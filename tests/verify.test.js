import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { reverseDns, forwardConfirms, verifyCrawler, ptrMatchesBot } from "../functions/_middleware.js";

/**
 * Verification tests — pin the DNS logic that separates a real crawler from a
 * forged user-agent.
 *
 * WHY THIS FILE EXISTS
 * 2026-11-15: a scanner sent 16 forged AI user-agents from one Dutch IP and
 * probed 126 credential paths in 2 seconds. The UA matcher could not tell it
 * from a real crawler — 280 of 668 production rows were that scanner.
 *
 * A broken verifier fails SILENTLY: every row becomes verified=0 (or worse,
 * verified=1 for an attacker) and the reports look normal. So the DNS calls
 * are mocked here and the OUTCOMES are asserted.
 */
function dohResponse(answer) {
  return Promise.resolve({
    ok: true,
    json: () => Promise.resolve({ Status: 0, Answer: answer }),
  });
}

describe("reverseDns", () => {
  afterEach(() => vi.restoreAllMocks());

  it("returns the PTR hostname for a real crawler IP (Googlebot)", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockReturnValueOnce(dohResponse([
        { type: 12, data: "crawl-66-249-66-1.googlebot.com." },
      ]));
    const ptr = await reverseDns("66.249.66.1");
    expect(ptr).toBe("crawl-66-249-66-1.googlebot.com");
    // DoH query must actually reverse the octets
    expect(fetchMock.mock.calls[0][0]).toContain("1.66.249.66.in-addr.arpa");
  });

  it("returns null when the IP has no PTR (a VPS / scanner)", async () => {
    vi.spyOn(globalThis, "fetch").mockReturnValueOnce(dohResponse([]));
    expect(await reverseDns("203.0.113.9")).toBeNull();
  });

  it("returns null on a network failure — never throws", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValueOnce(new Error("boom"));
    expect(await reverseDns("1.2.3.4")).toBeNull();
  });
});

describe("forwardConfirms (the step that actually blocks forgery)", () => {
  afterEach(() => vi.restoreAllMocks());

  it("confirms when the A record returns the SAME ip", async () => {
    vi.spyOn(globalThis, "fetch").mockReturnValueOnce(dohResponse([
      { type: 1, data: "66.249.66.1" },
    ]));
    expect(await forwardConfirms("crawl-66-249-66-1.googlebot.com", "66.249.66.1")).toBe(true);
  });

  it("REJECTS when PTR exists but forward-resolves elsewhere", async () => {
    // An attacker can set their own PTR. Forward-confirm catches it.
    vi.spyOn(globalThis, "fetch").mockReturnValueOnce(dohResponse([
      { type: 1, data: "10.0.0.99" },
    ]));
    expect(await forwardConfirms("fake.googlebot.com", "203.0.113.5")).toBe(false);
  });

  it("REJECTS on an empty answer", async () => {
    vi.spyOn(globalThis, "fetch").mockReturnValueOnce(dohResponse([]));
    expect(await forwardConfirms("nope.example", "1.2.3.4")).toBe(false);
  });
});

describe("verifyCrawler", () => {
  afterEach(() => vi.restoreAllMocks());

  it("verified=1 only when reverse AND forward AND owner-suffix all confirm", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockReturnValueOnce(dohResponse([{ type: 12, data: "crawl-66-249-66-1.googlebot.com." }]))
      .mockReturnValueOnce(dohResponse([{ type: 1, data: "66.249.66.1" }]));
    const r = await verifyCrawler({}, "GoogleOther", "66.249.66.1");
    expect(r.verified).toBe(1);
    expect(r.ptr).toBe("crawl-66-249-66-1.googlebot.com");
  });

  it("⚠️ FCrDNS alone is NOT enough — a Tor exit with valid PTR is rejected", async () => {
    // Live DNS 2026-12-21: 185.220.101.7 -> berlin01.tor-exit.artikel10.org
    // passes reverse+forward perfectly. It must still be verified=0.
    vi.spyOn(globalThis, "fetch")
      .mockReturnValueOnce(dohResponse([{ type: 12, data: "berlin01.tor-exit.artikel10.org." }]))
      .mockReturnValueOnce(dohResponse([{ type: 1, data: "185.220.101.7" }]));
    const r = await verifyCrawler({}, "GPTBot", "185.220.101.7");
    expect(r.verified).toBe(0);
    expect(r.ptr).toBe("berlin01.tor-exit.artikel10.org");
  });

  it("a VPS that sets PTR=googlebot.com is still rejected for GPTBot", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockReturnValueOnce(dohResponse([{ type: 12, data: "googlebot.com." }]))
      .mockReturnValueOnce(dohResponse([{ type: 1, data: "203.0.113.5" }]));
    const r = await verifyCrawler({}, "GPTBot", "203.0.113.5");
    expect(r.verified).toBe(0);
  });

  it("the 15 Nov scanner shape: forged UA, no PTR -> verified=0", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockReturnValueOnce(dohResponse([]))      // no PTR
      .mockReturnValueOnce(dohResponse([]));      // (not reached)
    const r = await verifyCrawler({}, "ClaudeBot", "185.220.101.7");
    expect(r.verified).toBe(0);
  });

  it("PTR exists but forward check fails -> verified=0", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockReturnValueOnce(dohResponse([{ type: 12, data: "attacker.example." }]))
      .mockReturnValueOnce(dohResponse([{ type: 1, data: "198.51.100.1" }]));
    const r = await verifyCrawler({}, "ClaudeBot", "185.220.101.7");
    expect(r.verified).toBe(0);
  });

  it("missing clientIp -> verified=0, no crash", async () => {
    expect((await verifyCrawler({}, "GPTBot")).verified).toBe(0);
    expect((await verifyCrawler(null, "GPTBot")).verified).toBe(0);
  });

  it("localhost / IPv6 are not verified (IPv4-only path)", async () => {
    expect((await verifyCrawler({ clientIp: "::1" }, "GPTBot")).verified).toBe(0);
  });

  // ⚠️ REGRESSION PIN — the bug that shipped 2026-12-21.
  // request.cf has country/asn/tls but NO clientIp field. The first version
  // read cf.clientIp, got undefined every time, and returned
  // {verified: 0, ptr: null} for 11 real crawler hits before anyone noticed.
  // The IP must come from the CF-Connecting-IP header (passed as ipOverride).
  it("request.cf WITHOUT the header yields no IP -> verified=0", async () => {
    // A realistic request.cf: no clientIp key at all.
    const realCfShape = { country: "US", asn: 15169, tlsVersion: "TLSv1.3" };
    const r = await verifyCrawler(realCfShape, "GoogleOther");
    expect(r.verified).toBe(0);
    expect(r.ptr).toBeNull();
  });

  it("the same cf shape WITH the header IP verifies", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockReturnValueOnce(dohResponse([{ type: 12, data: "crawl-66-249-66-1.googlebot.com." }]))
      .mockReturnValueOnce(dohResponse([{ type: 1, data: "66.249.66.1" }]));
    const realCfShape = { country: "US", asn: 15169, tlsVersion: "TLSv1.3" };
    const r = await verifyCrawler(realCfShape, "GoogleOther", "66.249.66.1");
    expect(r.verified).toBe(1);
  });
});

describe("ptrMatchesBot — the gate that stops VPS forgery", () => {
  it("accepts the real owning provider", () => {
    expect(ptrMatchesBot("GPTBot", "crawl-1.openai.com")).toBe(true);
    expect(ptrMatchesBot("GoogleOther", "crawl-66-249-66-1.googlebot.com")).toBe(true);
    expect(ptrMatchesBot("PerplexityBot", "host.perplexity.ai")).toBe(true);
  });

  it("rejects a hostname belonging to a different provider", () => {
    expect(ptrMatchesBot("GPTBot", "crawl-66-249-66-1.googlebot.com")).toBe(false);
    expect(ptrMatchesBot("ClaudeBot", "openai.com")).toBe(false);
  });

  it("rejects a Tor exit, a bare IP, null", () => {
    expect(ptrMatchesBot("GPTBot", "berlin01.tor-exit.artikel10.org")).toBe(false);
    expect(ptrMatchesBot("GPTBot", "203.0.113.5")).toBe(false);
    expect(ptrMatchesBot("GPTBot", null)).toBe(false);
  });

  it("an unmapped bot can never be verified — only claimed", () => {
    expect(ptrMatchesBot("SomeNewBot", "anything.com")).toBe(false);
  });

  it("suffix match requires a dot boundary (no look-alike domains)", () => {
    // 'evilopenai.com' must NOT pass as openai.com
    expect(ptrMatchesBot("GPTBot", "evilopenai.com")).toBe(false);
  });
});
