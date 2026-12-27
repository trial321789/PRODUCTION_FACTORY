# Captions + sound — timed plan

## Captions (measured + study)

- **One word at a time, 2 words max, never 3 (v3 standard, from video #07).** White text, black outline, centred near y=1250 of 1920, popping 88→100% on the spoken word. Measured in the decode of #07 (Toonimation, 0umFEGJdJbk, 140 labels): Sans, white + near-black outline, no box, **line height mean 4.2% of frame height (45.4 px on the 608×1080 canvas), median 4.26% (46 px), typical range 3.5–4.5% (38–49 px), hard cap 5.0% (54 px)**; 121 one-word labels, 19 two-word labels, **0 three-word labels**; each on screen ~0.1–0.6 s, hard in / hard out (a few fade in), bottom-centre, top of the text at y ≈ 68% of frame height (median 68.4%). On the 1080×1920 output canvas the same visual size is ×1.78: typical 68–87 px, cap 96 px — write the canvas next to every size so the two canvases are never mixed up.
- **The honest comparison (v3 — read this before changing the size).** #07's measured mean (45.4 px) is NOT smaller than #01–06 (their means run 37.6–48.5 px, medians 38–48 px; the old v2 range of 36–48 px already covers #07). What makes #07's captions read small and clean is (a) max 2 words per label, never 3 — a 3-word label at 46 px spans most of the frame width and reads as a big block; and (b) NO styled word in the caption band at all — #07 has only 2 styled texts in the whole video ("34" at 85 px, "ONE GIANTBRICK" at 38 px), both object text, and its only big numbers are object-following counters ("12" at 132 px, "00" at 108 px) that follow the object they count. The v2 fault was the 3-word labels and the styled words in the band, not the px number — so v3 caps the words and empties the band, and keeps the measured px range. A label over the 5.0% cap or with 3+ words is a REJECT, not a style choice (Gate J).
- **Timing:** labels land on the spoken word (within ~1–2 frames by eye). No label stays past its word — the screen is never piled with text.
- **Styled text (big/emphasis words):** #01 ×1, #02 ×16, #03 ×3, #04 ×2, #05 ×1, #06 ×3 — tilted, coloured (orange/yellow/red/blue/brown), thick outline, large size. Used for: numbers, in-world prop text (newspaper, check, signs), and the 2–3 biggest beats. #05 additionally sets emphasis words in ALL-CAPS at larger size ("IN DUST", "THE BOX", "LIES ON", "LIKE A HUMAN UMBRELLA").
- **Prop text lives on the props.** Newspaper headlines, checks, signs, tally marks — these are part of the world, drawn on the object, not floating captions. They get the big tilted coloured treatment.
- **Claude output:** the caption timing table — every word with time in and time out, from the voice timing. Never generate captions before the voice timing exists.

## Voice

- Calm, deadpan narration. The voice is never clipped.
- Voice first, captions timed to the voice — never the other way round.
- Delivery about 4 words per second, zero pauses (channel study). Word timings come from the recorded voice: mark each word's time, then build the shot plan and camera moves from those times minus ~0.1 s, so each move lands just as its word is heard.

## SFX (unconfirmed counts — treat as a plan, not a verified list)

- **Pattern (from the packaging timeline):** a whoosh/pop/ding lands on almost every caption pop (84 SFX hits on text-label-ins in #01). Dings mark numbers and reveals ("82", "an army"); whooshes mark scene/word changes.
- **Density:** about 8 hits per 10 seconds (channel study), peaking about 12 dB under the voice. Whooshes on camera moves, chimes on reveals, cartoon foley locked to on-screen actions (squeaks, bloops, drops, scrapes, thuds, register dings). About 1 in 3 scene changes gets a hit, not every one.
- **By type (tool signal candidates, 6 videos):** whoosh 177 · ding 99 · pop 68 · hit 12 (hit appears only in #04 and #06) — remainder unclassified in the files. These are signal candidates, not a verified SFX list.
- **Reference videos:** 69L18XqgIqc — voice + 31 SFX, 26 SFX land on text/sticker pops. e_6l6FkDKLQ — voice + 9 SFX (unconfirmed).
- **Claude output:** the SFX table — time, sound, on-screen trigger. Every SFX must have a visible trigger on screen at that exact time. No SFX where nothing visibly changes.

## Music

- Music bed about 20 dB under the voice (median 19.8 dB, range 14–23.5 dB in the channel study), light playful bed, mood shift at the twist, never silent.
- The tool measured music in only 1 of the first 6 decoded videos (#04: 126 BPM, F major, 55% of duration, ends before the video). #07 also has measured music (99.4 BPM, F major, 36% of duration). Treat the gaps as measurement gaps, not as "the other videos have no music".
- Final master about -14 LUFS, true peak -2 dBTP.
- Silence: no silent tail measured; videos end on the payoff.

## What NOT to do

- Captions with 3+ words per label. Split them — #07 never has more than 2 words in a label.
- A styled word inside the caption band. Big numbers live on the object they count, never in the caption band.
- A label over 5.0% line height (54 px on the 608 canvas). That is a REJECT, not a style choice.
- Captions with 4+ words per label. Split them.
- Captions covering the hands in an evidence close-up. Captions live at the bottom (75–85% height); evidence close-ups keep the hands in the upper 2/3 of the frame.
- Big styled words for everything. If everything is big, nothing is big.
- SFX spread evenly with no trigger. Every hit needs a visible cause.
- Music over the voice. The bed stays about 20 dB under the voice and ducks under speech.
