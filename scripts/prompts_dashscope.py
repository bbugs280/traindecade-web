"""The 3 image prompts for Train Decade — DashScope Wan2.6-t2i.

Style: dark, cinematic, moody, photorealistic-illustrative fitness imagery.
Each prompt is self-contained (no text overlays — text is rendered by Hugo/CSS).

⚠️ ETHNICITY RULE (Vincent, updated 2026-08-25): any subject who is a PERSON must
be drawn as mixed/varied ethnicity — NOT Asian-first, NOT limited to "East Asian
+ Western." Draw from a genuinely varied spread (East Asian, South Asian,
Latino/Hispanic, Black/African, Middle Eastern, Caucasian/European) and phrase
it as "ambiguous mixed ethnicity" WITHOUT naming one group first. Naming "East
Asian and Western" anchors Asian-first — that's exactly why past generations
kept drifting Asian. The audience is men 30-55 across EN + ZH markets, so no
single-ethnicity read.

⚠️ PALETTE (see traindecade skill): the site is warm editorial (cream/ink/jade),
NOT navy/crimson. The "hero" prompt below predates that decision and is
superseded — hero is now a stock photo (static/images/hero.jpg). Do not use
the navy/crimson "hero" prompt for new art.
"""
PROMPTS = {
    # Home hero — broad, motivational, "long game" theme
    # (Superseded: hero is now a static/images/hero.jpg stock photo. Kept for
    #  reference only — do NOT regenerate from this prompt without updating palette.)
    "hero": (
        "Cinematic wide shot of a seasoned man in his late 40s of ambiguous mixed "
        "ethnicity, standing in a dim "
        "industrial gym lit by a single dramatic overhead beam of light. Deep "
        "shadow and warm editorial tones, jade green rim lighting along his "
        "silhouette, volumetric light rays through dust, moody chiaroscuro, film "
        "grain, epic and quiet determination, photorealistic, shallow depth of "
        "field, 16:9 composition, no text, no watermark"
    ),
    # Welcome / brand anchor — the decade-long journey
    "welcome": (
        "A long row of empty gym benches receding into darkness, each bench lit by a "
        "warm pool of light, symbolizing years of consistent effort. Deep navy blue "
        "and emerald atmosphere, cinematic perspective, fog drifting low across the "
        "floor, moody and contemplative, photorealistic, film grain, no people, "
        "no text, no watermark"
    ),
    # Why a Decade — contrast between quick fix and long game
    "decade": (
        "Dramatic split composition: on the left a shattered, cracked stopwatch "
        "falling apart in mid-air, on the right a solid antique hourglass standing "
        "on a steel gym bench, sand flowing steadily. Deep charcoal background with "
        "crimson and jade neon glow, high contrast, cinematic lighting, "
        "photorealistic, moody, no text, no watermark"
    ),
    # Zone 2 / VO2max — the aerobic engine most lifters never build
    # No human figure (avoids the ethnicity rule + direction-flip problem) —
    # a still-life of the heart-engine metaphor carrying the thesis in one second.
    "zone2-vo2max": (
        "Cinematic still life on a dark wooden workbench: a heavyweight barbell lying "
        "horizontally, and beside it a glowing translucent anatomical heart with warm "
        "pulsing emerald-green light from within, faint electrical energy filaments "
        "veining its surface like an engine firing to life. The heart casts a soft jade "
        "glow over the steel bar, highlighting the contrast between raw strength and "
        "the untended engine. Deep charcoal background, moody chiaroscuro, volumetric "
        "light rays, photorealistic-illustrative, film grain, 16:9 composition, "
        "no text, no watermark, no people"
    ),
    # Balance / fall prevention — single-leg stance, functional independence
    # No face / no discernible ethnicity (backlit silhouette of the foot/leg only),
    # same approach as grip-strength to sidestep the ethnicity + direction issues.
    "balance-training": (
        "Cinematic still life of a single bare foot and lower leg balanced on its toes "
        "on a dark slate floor, heavily backlit so the figure is a near-silhouette "
        "with a strong jade-green rim light outlining the form, the other foot lifted "
        "slightly off the ground suggesting a delicate single-leg balance pose, warm "
        "editorial mood, deep charcoal background, moody chiaroscuro, volumetric light, "
        "photorealistic-illustrative, film grain, 16:9 composition, no text, no "
        "watermark, no face"
    ),
    # Muscle as metabolic armor — strength framed as a protective organ, not vanity.
    # From behind / near-total silhouette with jade rim light (ethnicity not
    # discernible, per the desk-worker/mobility cover lesson). The metaphor = armor.
    "metabolic-armor": (
        "Cinematic shot of a fit man in his 40s seen entirely from behind in "
        "near-total silhouette, photographed from the rear so his face is never "
        "visible and his ethnicity is impossible to discern. He stands bare-chested "
        "with his back and shoulders to the camera, heavily backlit by a warm "
        "editorial glow so his form is reduced to a dark outline, except for a "
        "strong jade-green rim light tracing the contours of his trapezius, delts, "
        "and spinal groove — the muscle itself reading as protective armor, almost "
        "plate-like under the light. Deep charcoal background, moody chiaroscuro, "
        "volumetric light rays, photorealistic-illustrative, film grain, 16:9 "
        "composition, no text, no watermark, face obscured by backlight"
    ),
    # Core strength for desk workers — sitting deconditioning the spine
    # Heavily backlit near-silhouette, face turned away / lost in shadow, jade rim
    # light — ethnicity NOT discernible (per the 2026-09-02 mobility-cover lesson:
    # skip "ambiguous mixed ethnicity", go straight to backlit on the FIRST pass).
    "core-strength-for-desk-workers": (
        "Cinematic scene in a dark modern office at night: a man sits tall and braced "
        "at a desk, seen in near-total silhouette, photographed from behind so his face "
        "is never visible and his ethnicity is impossible to discern. His whole form is "
        "backlit by a window glowing behind him, reducing him to a dark outline except "
        "for a strong jade-green rim light tracing the line of his straight spine, his "
        "shoulders, and the edge of the office chair and desk in front of him. A laptop "
        "and desk lamp sit on the desk, unlit, as dim props. The posture is upright and "
        "neutral — back straight, shoulders back — the silhouette itself carrying the "
        "message of a strong braced core. Deep charcoal and warm editorial tones, moody "
        "chiaroscuro, volumetric light, photorealistic-illustrative, film grain, 16:9 "
        "composition, no text, no watermark, face obscured by backlight"
    ),
    # Somatic awareness — re-learning to FEEL the body from the inside. This is
    # an INWARD/quiet concept, NOT activity (inverse of the action-scene rule):
    # a still-life of a paused, introspective moment. No person (avoids ethnicity
    # + the "activity" trap). Object at rest + soft draped textile + calm low-key
    # light. The metaphor = stillness/turning inward, sensing rather than doing.
    "somatic-awareness": (
        "Cinematic still life of a quiet, inward moment in a soft, warmly lit room: "
        "an unrolled dark yoga mat on a pale wooden floor, a single soft folded "
        "cream-colored cotton towel resting neatly on it, and beside the mat a waxed "
        "paper cup of cooling tea with a faint wisp of steam, a low soft window light "
        "falling across the scene in a single calm beam. Everything is still, "
        "undisturbed, restful — nothing recent, no motion, no activity, no weight, no "
        "active objects. The mood is contemplative and inwardly focused, as if someone "
        "is about to lie still and simply feel. Warm editorial cream and jade-green "
        "accent palette, soft diffused light, gentle shadows, photorealistic, film "
        "grain, 16:9 composition, no text, no watermark, no people, no hands"
    ),
    # Vitamin D after 40 — the deficiency-markers-not-supplement thesis: a blood
    # test vial is the hero (the STATUS CHECK), a small amber capsule is the
    # decoy (the pill you don't auto-need), a dumbbell fades in the background.
    # Still-life, no person/hands (avoids ethnicity + directionality). The contrast
    # = "check the number, not the bottle" reads through the vial vs capsule.
    "vitamin-d-after-40": (
        "Cinematic still life on a pale wooden surface in a warm, softly lit "
        "clinic-like room: in the foreground, a single upright glass blood-test "
        "vial with a small cork stopper, a small printed label band, and a thin "
        "line of rich amber liquid at its base, lit by a warm pool of light — the "
        "object radiating precision, measurement and truth; beside it, a single "
        "small amber gel capsule lying flat, slightly out of focus and in softer "
        "light, clearly the optional, secondary item; in the background fading "
        "into gentle shadow, a single small dumbbell resting, dim and indistinct, "
        "suggesting muscle/strength without dominating. Conveying that the blood "
        "level is the thing to check, the capsule is merely optional, and training "
        "sits behind it all. Warm editorial cream and jade-green accent palette, "
        "soft diffused light, gentle chiaroscuro, photorealistic-illustrative, "
        "film grain, 16:9 composition, no text, no watermark, no people, no hands"
    ),
    # Collagen for tendons after 40 — the "load is the active ingredient" thesis:
    # the hero object is the LOADED tendon stand-in (a taut resistance band under
    # tension) while the supplement is only the supply line (a plain unbranded scoop
    # of powder beside it). Still-life, no person/hands (avoids ethnicity +
    # directionality). The contrast = "the work is the drug, the powder is just stock."
    "collagen-tendons": (
        "Cinematic still life on a dark slate surface in a warm, moody low-key room: "
        "in the foreground, a single taut grey resistance band stretched under visible "
        "tension between two dark steel pegs, its fibres catching a warm rim light so "
        "the tension itself is the subject — the loaded connective tissue; beside it, "
        "a plain unbranded scoop of fine pale collagen powder resting in a small dark "
        "dish, matte and understated, clearly the secondary supply item rather than the "
        "hero; in the background, fading into soft shadow, a single thick coil of "
        "natural hemp rope suggesting tendon structure, dim and indistinct. Conveying "
        "that the tension and the load are the active ingredient, and the powder is "
        "only the raw material feeding it. Warm editorial cream and jade-green accent "
        "palette, soft diffused light, gentle chiaroscuro, photorealistic-illustrative, "
        "film grain, 16:9 composition, no text, no watermark, no people, no hands"
    ),
    # Protein powder comparison — the PILLAR post's thesis: the "best protein"
    # ranking flips depending on how long you measure, so the leaderboard is a
    # stopwatch artefact. Hero = a row of identical unbranded powder mounds
    # (the false ranking), with a single taller/brighter one called out.
    # Still-life, no person/hands (avoids ethnicity + directionality).
    "protein-comparison": (
        "Cinematic still life on a dark slate surface in a warm, moody low-key room: "
        "a row of six small identical dark ceramic dishes, each holding a neat mound "
        "of fine protein powder, all in slightly different natural shades — pale cream, "
        "soft ivory, light tan, warm beige, muted ochre and faint sage — lined up evenly "
        "from foreground receding into soft shadow, as if ranked in order; the second "
        "dish from the left catches a single warm rim light so it reads as the one being "
        "singled out as 'the winner', the rows behind it falling progressively into "
        "gentle shadow. A plain unbranded measuring scoop rests flat beside the first "
        "dish, matte and understated. Conveying that the ranking between these near-"
        "identical mounds is arbitrary and depends on how you measure. Warm editorial "
        "cream and jade-green accent palette, soft diffused light, gentle chiaroscuro, "
        "photorealistic-illustrative, film grain, 16:9 composition, no text, no "
        "watermark, no people, no hands"
    ),
    # Pump vs real muscle — the sleeve that no longer fits. The thesis is the
    # moment a dress shirt can't contain a trained arm (the proof it's real
    # growth, not a transient pump). Still-life, no face/ethnicity: a single
    # arm reaching into a tailored dress shirt, the sleeve drawn taut at the
    # elbow/tricep. The arm is backlit near-silhouette (ethnicity not
    # discernible). The FRICTION between office tailoring and a training body
    # is the whole point — the seam under strain carries it in one glance.
    "pump-or-real-muscle": (
        "Ultra-dramatic cinematic mid-shot in a moody gym changing room, the moment of a "
        "Hulk-like eruption: an enormously muscular man from the chest up, photographed from "
        "a low heroic angle and heavily backlit into a near-total silhouette so his face and "
        "ethnicity are completely impossible to discern, both arms thrown wide as he tears "
        "his crisp pale dress shirt to shreds from the inside — the entire front of the shirt "
        "exploding outward in jagged strips, dozens of buttons spinning through the air, torn "
        "fabric fragments and loose threads frozen mid-flight, seams bursting across the "
        "chest and shoulders as his back, traps and biceps swell against the ripping cloth. "
        "Crackling amber and jade-green energy veins glowing across his flexed torso, "
        "dramatic motion blur on the tearing fabric, dust and fabric fibres backlit in the "
        "air, veins and muscle striations lit by a strong warm rim light. Deep charcoal "
        "background, high-contrast chiaroscuro, intense volumetric god-rays through the "
        "locker-room haze, photorealistic-illustrative, film grain, 16:9 composition, no text, "
        "no watermark, face completely obscured by backlight, ethnicity absolutely not "
        "discernible"
    ),
    # Muscle power — the SPEED half of force. The thesis is power (force ×
    # velocity) as the longevity signal strength misses. Movement-scene cue,
    # not a symbolic prop: an explosive weighted upper-row / dynamic pull,
    # motion blur on the weight to read "fast", backlit near-silhouette so
    # ethnicity/face are not discernible (per the ethnicity rule).
    # CNS-fatigue myth — the debated "command centre" signal. Thesis: heavy
    # lifting feels systemic but the fatigue lives in the muscle. Movement-scene
    # cue: a heavy squat grinding up out of the hole, near-silhouette so
    # ethnicity/face are not discernible (per the ethnicity rule). No brain/
    # anatomy prop (avoids the "fried battery" cliché the post refutes).
    "cns-fatigue-recovery-time": (
        "Cinematic wide shot of a quiet, empty industrial gym at the end of the day, "
        "a single loaded barbell resting on the platform in the foreground still bearing "
        "the plates from the last session, a man in his forties of ambiguous mixed ethnicity "
        "walking away toward the far exit with his back to camera and face completely "
        "unseen, gym bag over one shoulder, the space empty and still behind him, "
        "faint jade-green light falling through high dusty windows onto the abandoned bar, "
        "deep charcoal shadows, high-contrast chiaroscuro, warm editorial tones, "
        "volumetric haze, the feeling of deliberate rest rather than exhaustion, "
        "photorealistic-illustrative, film grain, 16:9 composition, no text, no watermark, "
        "face completely obscured, ethnicity not discernible"
    ),
    "does-heavy-lifting-fry-your-cns": (
        "Cinematic low-angle shot of a powerfully built man grinding out the bottom "
        "of a heavy barbell back squat in a dim industrial gym, photographed from "
        "the side and heavily backlit into a near-total silhouette so his face and "
        "ethnicity are completely impossible to discern, knees braced wide, barbell "
        "bowed across his upper back under load, chalk dust suspended in the air, "
        "subtle strain tremor in the bar, jade-green rim light tracing the curve of "
        "his back and the bar, deep charcoal background, high-contrast chiaroscuro, "
        "warm editorial tones, volumetric light through gym haze, "
        "photorealistic-illustrative, film grain, 16:9 composition, no text, no "
        "watermark, face completely obscured, ethnicity not discernible"
    ),
    "muscle-power": (
        "Cinematic mid-shot of a powerfully built man performing an explosive weighted "
        "upper-row in a dim industrial gym, photographed from behind at a low heroic angle "
        "and heavily backlit into a near-total silhouette so his face and ethnicity are "
        "completely impossible to discern, a loaded barbell or heavy dumbbell snapped upward "
        "with visible motion blur on the weight to convey explosive speed, chalk dust kicked "
        "into the air, a stopwatch or marked timing line barely visible in the background to "
        "carry the 'speed' thesis. Deep charcoal background, jade-green rim light tracing his "
        "back and shoulders, high-contrast chiaroscuro, warm editorial tones, volumetric light "
        "through gym haze, photorealistic-illustrative, film grain, 16:9 composition, no text, "
        "no watermark, face completely obscured, ethnicity not discernible"
    ),
    # Padel #41 — "the injury isn't the sport, it's the ramp".
    # Object-led still life (the DashScope lesson from after-deload: props suppress
    # the generic-gym prior better than scenes). A glass-box court edge + paddle
    # + ball on the floor = the moment before a first session.
    "padel-court-entry": (
        "Cinematic still life at the corner of an empty padel court at dusk: a single "
        "perforated black padel paddle resting flat on the blue court surface beside "
        "one yellow ball, the low glass wall of the court catching a hard reflection, "
        "faint white court lines receding into shallow focus. Deep charcoal and cool "
        "blue palette, one warm amber light source raking across the glass from the "
        "right, moody chiaroscuro, volumetric haze, long shadows, photorealistic-"
        "illustrative, subtle film grain, 16:9 composition, quiet and expectant, "
        "no people, no text, no watermark"
    ),
    # After the deload — the re-entry/"coming back" post.
    # ⚠️ DashScope will NOT render an unloaded bar or a chalk-free gym: 5 attempts
    # (empty barbell, bare rack, wooden floor, workbench still life) ALL came back with
    # plates and/or chalk injected. A workbench STILL LIFE is the only framing that
    # suppresses the gym-scene prior — but residue still appears. Accepted because the
    # residue ("a session just ended, next one pending") MATCHES the post's thesis:
    # the quiet moment before/after training, not the exertion itself.
    "after-deload": (
        "Cinematic still life on a dark wooden workbench against a deep charcoal "
        "background: a single neat coil of black lifting straps resting beside a small "
        "folded grey cotton towel, and a simple brushed-steel water bottle standing "
        "upright, all arranged with deliberate care as if set down at the end of a "
        "session. Warm soft directional light rakes across the workbench from the left, "
        "moody chiaroscuro, volumetric light rays, deep shadows pooling in the "
        "background, photorealistic-illustrative, subtle film grain, 16:9 composition, "
        "calm quiet and orderly, no people, no text, no watermark"
    ),
    # The week-off PR post. Deliberately NOT an empty barbell or a resting gym scene —
    # "after-deload" already owns the resting-bar visual, and DashScope injects plates
    # and chalk into unloaded-bar prompts anyway (documented above). This post's subject
    # is ARRIVAL and DISPLACEMENT: a bag dropped by a door, travel having just ended.
    # Props suppress the gym prior; the suitcase carries the narrative on its own.
    "week-off-pr": (
        "Cinematic still life in the quiet entryway of a minimalist apartment against a "
        "deep charcoal wall: a worn leather holdall bag and a rolled-up navy travel "
        "jacket resting on a light wooden floor beside a pair of plain white walking "
        "shoes set side by side, all placed down with casual care as if someone has just "
        "walked in and left them there. Late afternoon window light rakes across the "
        "floor from the right, warm amber against cool shadow, moody chiaroscuro, "
        "volumetric dust motes in the beam, long soft shadows, photorealistic-"
        "illustrative, subtle film grain, 16:9 composition, calm and still, no people, "
        "no text, no watermark"
    ),
    # Diagnostic-vs-assumption post. The subject is SEPARATING ONE CAUSE FROM ANOTHER
    # among several that feel identical. Two identical-looking vessels, one empty:
    # the reader cannot tell which by looking, which is the whole point. No gauge,
    # no dial, no readout — DashScope renders numerals onto instrument faces.
    "how-to-tell-cns-fatigue-from-ordinary-tiredness": (
        "Cinematic still life on a worn dark slate table: two identical unglazed "
        "ceramic cups side by side, one holding dark coffee and the other visibly "
        "empty with only a faint stain at the bottom, a scatter of loose coffee beans "
        "between them, and a small unmarked brass spoon resting flat in the foreground. "
        "The two cups are the same shape and the same colour — only the contents differ. "
        "Warm amber lamplight rakes in from the upper left at a low angle, long soft "
        "shadows, glowing dust motes suspended in the beam, deep charcoal background "
        "falling away to black, shallow depth of field, photorealistic-illustrative, "
        "subtle film grain, 16:9 composition, quiet and diagnostic, no people, no hands, "
        "no text, no lettering, no numerals, no printed words anywhere in the frame, "
        "no labels, no logos, no watermark"
    ),

    "zh-cns-fatigue-hub": (
        "Four plain off-white library index cards laid flat on a worn dark wooden "
        "desk, arranged in a neat row left to right, evenly spaced, each card very "
        "slightly overlapping the next. The cards are clean and undamaged — crisp "
        "square corners, flat, no creases, no burns, no stains, no markings of any "
        "kind, entirely blank on their faces. Each card has one small clean punched "
        "hole at its top centre. A single thin dark cord passes through all four "
        "holes in sequence, linking them like a simple card catalogue string, the "
        "cord continuing away past the last card. A small brass paperweight sits at "
        "the far left edge of the desk. Warm amber desk-lamp light rakes in from the "
        "upper left at a low angle, casting soft consistent shadows beneath each "
        "card, faint dust visible in the light beam, deep charcoal background "
        "falling away to black, shallow depth of field, photorealistic "
        "documentary still-life, subtle film grain, 16:9 composition, calm and "
        "orderly, the sense of four things that belong in a fixed sequence, "
        "no people, no hands, no animals, no paw prints, no fingerprints, "
        "no text, no lettering, no numerals, no writing, no handwriting, "
        "no printed words anywhere in the frame, no labels, no logos, no watermark"
    ),
}
