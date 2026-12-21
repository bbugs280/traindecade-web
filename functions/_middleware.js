/**
 * AI Crawler Logger — Cloudflare Pages Function (middleware)
 *
 * PURPOSE: Cloudflare Pages produces no access logs, so AI crawler fetches are
 * invisible. This middleware runs on every request to the deployed site,
 * identifies AI/LLM crawlers by User-Agent, records each fetch to D1, and
 * passes the request through untouched. No HTML rewriting, no JS injection.
 *
 * ⚠️ WHY `functions/_middleware.js` AND NOT `_worker.js` (learned 2026-11-14):
 *   A `_worker.js` in the output root reported "Compiled Worker successfully"
 *   on every deploy but NEVER registered as a Pages Function. Proven by:
 *     - `wrangler pages deployment tail` → "does not have a Pages Function,
 *        you cannot tail a static site"
 *     - tail produced zero lines across 3 live requests
 *     - `/_worker.js` returned 404 (stripped, not served, not registered)
 *   `_middleware.js` under `functions/` is the documented entrypoint and works
 *   in standard Pages mode where `_worker.js` is silently dropped.
 *   Do NOT move this back to `_worker.js`.
 *
 * ⚠️ WHY IT MUST NOT `fetch(request)` BLINDLY:
 *   Re-fetching the same URL re-enters Cloudflare and loops (error 1042).
 *   We serve assets via env.ASSETS instead, which resolves inside the
 *   deployment with no network hop.
 */

const BOT_SIGNATURES = [
  ["OAI-SearchBot", /OAI-SearchBot/i],
  ["ChatGPT-User", /ChatGPT-User/i],
  ["GPTBot", /GPTBot/i],
  ["ClaudeBot", /ClaudeBot/i],
  ["Claude-User", /Claude-User/i],
  ["anthropic-ai", /anthropic-ai/i],
  ["PerplexityBot", /PerplexityBot/i],
  ["Perplexity-User", /Perplexity-User/i],
  ["Google-Extended", /Google-Extended/i],
  ["GoogleOther", /GoogleOther/i],
  ["BingBot", /bingbot/i],
  ["meta-externalagent", /meta-externalagent/i],
  ["Applebot-Extended", /Applebot-Extended/i],
  ["Amazonbot", /Amazonbot/i],
  ["Bytespider", /Bytespider/i],
  ["CCBot", /CCBot/i],
  ["cohere-ai", /cohere-ai/i],
  ["Diffbot", /Diffbot/i],
  ["YouBot", /YouBot/i],
  ["AI2Bot", /AI2Bot/i],
  ["Timpibot", /Timpibot/i],
  ["DuckAssistBot", /DuckAssistBot/i],
  ["MistralAI-User", /MistralAI-User/i],
];

function identifyBot(ua) {
  if (!ua) return null;
  for (const [name, re] of BOT_SIGNATURES) {
    if (re.test(ua)) return name;
  }
  return null;
}

/**
 * ⚠️ A USER-AGENT IS A CLAIM, NOT PROOF — added 2026-11-16
 *
 * 2026-11-15 22:15:40 HKT: 126 requests in 2 seconds from the Netherlands,
 * 16 distinct FORGED user-agents (ClaudeBot, GPTBot, PerplexityBot, CCBot,
 * Bytespider, Amazonbot, YouBot, bingbot...), every one probing credential
 * paths (/.env.backup, /secrets/service-account.json,
 * /config/gcp-credentials.json, /debug/vars).
 *
 * The UA matcher cannot tell that apart from a real crawler — it matched all
 * 16. 280 of 668 production rows (42%) were that scanner, and the 15 Nov
 * "518 fetches" spike was really ~23.
 *
 * VERIFICATION = reverse-DNS the source IP, then forward-resolve the name back
 * and confirm it returns the SAME IP. Only then is the crawler real:
 *   1.1.1.1 -> PTR one.one.one.one -> A 1.1.1.1  ✅ verified
 *   forged UA from a VPS          -> PTR no matching name ❌ claimed only
 *
 * ⚠️ Forward-confirmation is the whole point. A PTR record alone is trivially
 * forged by anyone controlling reverse DNS for their own IP. Skipping the
 * forward check is the classic mistake — do not "simplify" it away.
 *
 * ⚠️ Verified crawlers usually publish an expected hostname suffix. We keep
 * the ptr and let reports filter; we do NOT hard-fail on a suffix list,
 * because that list goes stale and would silently drop real crawlers.
 *
 * DOH (DNS-over-HTTPS) is used because Pages Functions have no raw DNS API.
 * Failures are non-fatal: on any error verified=0 (claim unverified), never
 * a dropped log line and never a failed page load.
 */
const DOH = "https://cloudflare-dns.com/dns-query";

/** Reverse-resolve an IP to its PTR hostname, or null. */
export async function reverseDns(ip) {
  try {
    const rev = ip.split(".").reverse().join(".") + ".in-addr.arpa";
    const r = await fetch(`${DOH}?name=${rev}&type=PTR`, {
      headers: { accept: "application/dns-json" },
    });
    const j = await r.json();
    const ans = (j.Answer || []).find((a) => a.type === 12);
    if (!ans) return null;
    // DoH returns the PTR value with a trailing dot
    return ans.data.replace(/\.$/, "");
  } catch (e) {
    return null;
  }
}

/** Forward-resolve a hostname and confirm it returns the original IP. */
export async function forwardConfirms(hostname, ip) {
  try {
    const r = await fetch(`${DOH}?name=${hostname}&type=A`, {
      headers: { accept: "application/dns-json" },
    });
    const j = await r.json();
    const ips = (j.Answer || [])
      .filter((a) => a.type === 1)
      .map((a) => a.data);
    return ips.includes(ip);
  } catch (e) {
    return false;
  }
}

/**
 * ⚠️⚠️ FCrDNS ALONE IS NOT ENOUGH — the owner-suffix check is mandatory.
 *
 * Verified against live DNS 2026-12-21: a Tor exit node
 * (185.220.101.7 -> berlin01.tor-exit.artikel10.org) passes reverse+forward
 * confirmation perfectly. So does any VPS whose operator sets a PTR record.
 * FCrDNS only proves "this IP controls the name it resolves to" — it does NOT
 * prove the name belongs to the crawler being claimed.
 *
 * Therefore verified=1 requires THREE things:
 *   1. reverse DNS gives a PTR hostname
 *   2. forward-resolving that hostname returns the same IP (FCrDNS)
 *   3. the PTR hostname matches the owning provider for that bot
 *
 * Without (3) an attacker rents a VPS, sets PTR=googlebot.com, and is logged
 * as a verified Googlebot. The suffix list is per-bot and MUST be checked;
 * it is the difference between "this IP is who it says" and "this IP is a
 * Google bot".
 */
const BOT_PTR_SUFFIX = {
  GPTBot: ["openai.com"],
  "OAI-SearchBot": ["openai.com"],
  "ChatGPT-User": ["openai.com"],
  ClaudeBot: ["anthropic.com"],
  "Claude-User": ["anthropic.com"],
  "anthropic-ai": ["anthropic.com"],
  PerplexityBot: ["perplexity.ai", "perplexity.bot"],
  "Perplexity-User": ["perplexity.ai", "perplexity.bot"],
  BingBot: ["search.msn.com", "microsoft.com"],
  GoogleOther: ["googlebot.com", "google.com"],
  "Google-Extended": ["googlebot.com", "google.com"],
  "Applebot-Extended": ["applebot.apple.com", "apple.com"],
  Amazonbot: ["crawl.amazonbot.amazon.com", "amazon.com"],
  CCBot: ["commoncrawl.org"],
  Bytespider: ["bytedance.com", "bytedance.jp", "snssdk.com"],
  "meta-externalagent": ["fbs1-1.fna.facebook.com", "facebook.com", "meta.com"],
  YouBot: ["you.com"],
  "cohere-ai": ["cohere.com", "cohere.ai"],
  DuckAssistBot: ["duckduckgo.com"],
  "MistralAI-User": ["mistral.ai"],
  Timpibot: ["timpibot.com"],
};

/** Does this PTR hostname belong to the provider that owns this bot? */
export function ptrMatchesBot(bot, ptr) {
  if (!ptr) return false;
  const suffixes = BOT_PTR_SUFFIX[bot];
  // A bot we have no suffix mapping for cannot be *verified* — it can only be
  // claimed. Better an honest verified=0 than a false verified=1.
  if (!suffixes) return false;
  const host = ptr.toLowerCase();
  return suffixes.some((s) => host === s || host.endsWith("." + s));
}

/**
 * Returns { verified: 0|1, ptr }. Never throws.
 * verified=1 only when reverse DNS, forward confirmation, AND the owning
 * provider suffix all check out.
 */
export async function verifyCrawler(cf, bot, ipOverride) {
  // ⚠️ Cloudflare Pages does NOT put the client IP on request.cf.
  // request.cf has country, asn, tls, etc. but NO clientIp field — reading
  // cf.clientIp gives undefined, which made every verification return
  // { verified: 0, ptr: null } silently for 11 consecutive crawler hits.
  // The client IP is ONLY in the CF-Connecting-IP request header.
  const ip = ipOverride || (cf && cf.clientIp) || "";
  if (!ip || !/^\d+\.\d+\.\d+\.\d+$/.test(ip)) return { verified: 0, ptr: null };
  const ptr = await reverseDns(ip);
  if (!ptr) return { verified: 0, ptr: null };
  const ok = await forwardConfirms(ptr, ip);
  if (!ok) return { verified: 0, ptr };
  // ⚠️ Third gate — without it any VPS with a PTR passes as any bot.
  if (!ptrMatchesBot(bot, ptr)) return { verified: 0, ptr };
  return { verified: 1, ptr };
}

/**
 * Credential-probing paths are not AI traffic, whatever the UA claims.
 *
 * ⚠️ Deliberately does NOT match a bare `/api/`. traindecade has a real
 * `/api/subscribe` Pages Function (MailerLite signup, added 2026-11-23) — a
 * naive `/api/` pattern would classify the site's own endpoint as an attack.
 * The scanner we saw probed `/api/4/config` and `/api/v1/config/`; both are
 * caught by the `config` alternation, so dropping `/api/` loses nothing.
 *
 * This is a SECONDARY signal only. The primary defence is DNS verification
 * (verifyCrawler): a scanner that probes a real page is still caught there,
 * and a real crawler that happens to request a `config` URL is still trusted
 * if its IP confirms.
 */
const SECRET_PROBE =
  /(\.env|credential|secret|service-account|gcloud|firebase|application_default|\/debug\/|config)/i;

/**
 * ⚠️ DUPLICATE-ROW GUARD (v2 — 2026-11-14)
 *
 * SYMPTOM: every crawler fetch logged TWICE — once as `traindecade.com`, once
 * as `traindecade.pages.dev`, ~2ms apart with near-identical timestamps.
 * Production evidence: PerplexityBot on /dedupe-probe-3/ recorded as
 *   00:55:07.742 pages.dev   +   00:55:07.748 traindecade.com
 *
 * FIRST ATTEMPT FAILED: an in-memory Map keyed on bot+path. Pages does not
 * preserve module-level state across requests, so the Map was always empty.
 * Do NOT reintroduce an in-memory guard here.
 *
 * THIS VERSION: the guard lives in D1, the only state that actually persists.
 * A UNIQUE index on (bot, path, ts_bucket) makes the second insert a no-op via
 * INSERT OR IGNORE. ts_bucket is the timestamp truncated to 10 seconds — far
 * wider than the 2ms duplicate gap, far narrower than two genuine crawler hits
 * on the same page.
 */
const DEDUPE_BUCKET_SECONDS = 10;

/** 2026-11-14T00:55:07.742Z -> 2026-11-14T00:55:00.000Z */
function tsBucket(iso) {
  const d = new Date(iso);
  d.setUTCSeconds(
    Math.floor(d.getUTCSeconds() / DEDUPE_BUCKET_SECONDS) * DEDUPE_BUCKET_SECONDS,
    0
  );
  return d.toISOString();
}

export async function onRequest(context) {
  // ⚠️ `ctx` DOES NOT EXIST in Pages Functions. The Service-Worker-style
  // `fetch(req, env, ctx)` signature gives you ctx; the Pages middleware
  // signature does NOT. Using context.ctx.waitUntil threw:
  //   TypeError: Cannot read properties of undefined (reading 'waitUntil')
  // Verified via `wrangler pages deployment tail` on 2026-11-14 — every
  // crawler request returned HTTP 500 while browsers stayed 200, because the
  // exception only fired on the logging branch.
  // `waitUntil` lives on the context object itself.
  const { request, env, waitUntil, next } = context;

  const ua = request.headers.get("user-agent") || "";
  const bot = identifyBot(ua);
  const url = new URL(request.url);

  // ⚠️ Use next(), NOT env.ASSETS.fetch(request).
  // `env.ASSETS` only exists in a `_worker.js` (Advanced Mode) deployment.
  // In Functions/middleware the documented way to reach the static asset is
  // next().
  const response = await next();

  // ⚠️ KEEP THE PREVIEW HOST OUT OF SEARCH / AI INDEXES (added 2026-11-14)
  // Crawlers discovered `traindecade.pages.dev` before the custom-domain
  // cutover and never learned the real domain is canonical. Production D1
  // showed OAI-SearchBot spending most of its fetches on the .pages.dev host —
  // crawl budget split across two hostnames for identical content.
  // `X-Robots-Tag: noindex` consolidates everything onto traindecade.com.
  // Applied ONLY to non-custom-domain hosts: the apex and www must stay
  // indexable. `noindex` not `noindex, nofollow` — crawlers should still walk
  // links on the preview, just not index those URLs.
  //
  // ⚠️ This must NOT return early. Logging below has to run for preview-host
  // fetches too — otherwise you lose the only signal that the preview is still
  // being crawled. Rewrap the response, then fall through.
  const isPreviewHost = url.hostname.endsWith(".pages.dev");
  let outResponse = response;
  if (isPreviewHost) {
    const headers = new Headers(response.headers);
    headers.set("X-Robots-Tag", "noindex");
    outResponse = new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  }

  if (bot && env.DB) {
    waitUntil(
      (async () => {
        try {
          const now = new Date().toISOString();
          // Verify the claimed identity before we record it as AI traffic.
          // A forged UA resolves to no PTR (or fails forward-confirm) and is
          // stored as verified=0 — still recorded (it is evidence of an
          // attacker), but never counted as AI by the reports.
          // ⚠️ The client IP is in the CF-Connecting-IP header, NOT request.cf.
          const { verified, ptr } = await verifyCrawler(
            request.cf,
            bot,
            request.headers.get("cf-connecting-ip") || ""
          );
          // INSERT OR IGNORE + the unique index on (bot, path, ts_bucket)
          // is the whole dedupe mechanism. No application-side state.
          await env.DB.prepare(
            `INSERT OR IGNORE INTO ai_fetches
               (ts, host, bot, path, method, status, country, bytes, ua, ts_bucket,
                verified, ptr)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          )
            .bind(
              now,
              url.hostname,
              bot,
              url.pathname,
              request.method,
              response.status,
              (request.cf && request.cf.country) || "",
              response.headers.get("content-length") || "",
              ua.slice(0, 300),
              tsBucket(now),
              verified,
              ptr
            )
            .run();
        } catch (err) {
          // A logging failure must never break a page load.
          console.error("ai_fetches insert failed:", err && err.message);
        }
      })()
    );
  }

  return outResponse;
}
