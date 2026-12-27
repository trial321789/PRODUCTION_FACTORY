# Ricks Clips research — what the channel actually does

Research date: 9 December 2026. Method: web search on the channel handle, the channel's own description, and two independent write-ups that measured the channel frame by frame. Only facts found in those sources are written here. Anything the research did not show is marked "not found". Full source notes (with video IDs) are in the work directory, not in this skill — this skill contains no links.

## The channel (found in research)

- Handle: @RicksClips3000. Name on the channel: Ricks Clips.
- Channel description, in its own words: "Hey I'm Rick! Just a regular guy who loves doing voiceovers."
- Joined YouTube 26 August 2025, listed in the United States.
- Size found in research: about 223,000 subscribers, 150 videos, about 480 million views (read 1 December 2026); a second reading the same week showed 225,000 subscribers; an earlier screenshot showed 152,000 subscribers and 148 videos. Subscriber counts move fast — do not quote a fixed number as a fact.
- Format: almost all views are Shorts (100% of views in a 28-day snapshot). Average video length about 1.1 minutes. Upload frequency about 4 per week.
- The format became popular in October 2026. Its 15 newest Shorts at the time (19 October – 6 November 2026) had 167 million views between them, 5 of them past 10 million.

## Top videos found (titles + views as reported, dates differ by source)

- "The Ancient Jar That Warned an Empire" — 33–35 million views, the most viewed found.
- "Why Perfect Railroads Don't Work" — 28–32 million.
- "The Job Nobody Wants in Japan" — 17–17.7 million.
- "Why Sailors Carried Storm Oil" — 15–15.9 million.
- "Your Brain's Secret Idea Zone" — 15–15.6 million.
- "The Window That Breaks Japan's Gambling Law" — 15.3 million.
- "What the Grave Bell Really Meant" — 12.7 million.
- "This Shape Saved Roller Coasters" — 9.6–15 million.
- "The Pink Prison Cell Experiment" — 9.8 million.
- "Levels of Pirate Cannonballs" — 9.6 million.
- "How One Cart Stopped an Entire Army" — 9.4–11.1 million (our decoded #01; our download metadata said 11,106,083 views).
- "How Mine Salting Worked" — 7.1–7.7 million (our decoded #02; our download metadata said 7,747,429 views).
- "An Unstoppable Spear vs an Unbreakable Shield" — 9.4 million. "Why Humans Can't Pick Random Numbers" — 9.2 million. "The Burglar Who Only Moved Furniture" — 9.3 million.
- First hit found: "What If Humans Invented Teleportation?" — 7.2 million.

## The style, as the independent frame-by-frame study measured it

The study measured 19 Ricks Clips videos, about 33,000 frames, and wrote its findings as numbers, not opinions:

- **Characters:** flat 2D cutout figures. Big round head, slightly wider than tall, about half the whole figure. Thick near-black brown brush outline, about 6% of head width, heavier at the bottom. Pear-shaped pill body, one flat colour. Chunky limbs, small dark hands, small dark foot ovals. Tall dark oval eyes by default. Faces: neutral, grin, beam, smile, smugsmile, smirk, sly, bored, sleepy, stern, angry, shock, nervous, think, laugh, wink. Thick arched brows, always visible. Hats sit on the crown.
- **Camera:** one continuous flight, about 0 hard cuts, a new composition every ~2.1 seconds, camera moving on 83% of frames, roll drifting on ~38% of frames.
- **Motion:** 96.6% of frames have motion, about one third of the pixels move on an average frame, longest still moment under 0.5 seconds. Motion comes from 7 layers stacked in every shot: story action, face, body idle, reactors, props and effects, living environment, parallax. Every shot needs at least 4 layers. Motion is NOT pulsed on words (measured flat).
- **Script:** paradox in the very first line, rapid escalation (two or three details that make it sound impossible), a pivot, a twist in the last second. Delivery about 4 words per second with zero pauses.
- **Captions:** one word at a time, white with a black outline, centred near y=1250 of 1920, popping 88→100% on the word.
- **Audio:** music bed about 20 dB under the voice (median 19.8 dB, range 14–23.5 dB in the study), light playful bed, mood shift at the twist. SFX about 8 hits per 10 seconds, peaking about 12 dB under the voice. Final master about -14 LUFS.
- **World:** dense, ornate, inked sets with painted textures (velvet, bricks, wallpaper, boards). Lighting presets per mood: golden key + violet shadows for drama, moon-blue for explanation, warm stage, cold cell, fire orange. One cutaway / mechanism shot per video. Faces and heads stay pure white in every scene — scene light never touches the characters.
- **Colour:** 4+ distinct hue families per frame, bright overall, neutral warmth, never a one-colour grade. White flashes: 0–1 per video, only for literal light sources. 3–6 in-world signs or labels per video that carry a joke or a fact.

## Match / mismatch against our own 6 decoded videos

Our 6 videos were decoded with rea-video (no VLM). Three of them are Ricks Clips videos by channel metadata: #01 Cart/Army (i4hYq1oSXTg), #02 Mine Salting (TRUkQ1wbV2E), #03 Roller Coasters (QlDPMzGmYac). #04 is MiloQ, #05 is claudeguy, #06 is AnimaP — same style family, different channels.

| Point | Independent study (19 Ricks videos) | Our 6-video decode | Verdict |
|---|---|---|---|
| Camera never stops | Moving on 83% of frames, new composition every ~2.1 s, longest still under 0.5 s | Smooth move on 91.8% of runtime; detector found long shots up to 32.1 s | MATCH on "never stops". MISMATCH on shot length: our detector counts hard cuts, so a 32 s "shot" is really many compositions inside one flight. v2 follows the study: re-compose every ~2.1 s. This mismatch is exactly why v1 felt like a slideshow. |
| Character head | Head about half the figure, wider than tall, thick brush outline ~6% of head width | V1 wrote "head ≈ 1/3 of body, thin 2–3 px outline" | MISMATCH — v1 under-sized the head and thinned the outline. v2 uses the study's proportions. Frame sheets confirm: in close-ups the head fills most of the frame. |
| Character limbs | Chunky limbs | V1 wrote "thin black stick limbs" | PARTIAL MISMATCH — #01–#03 show thin limbs, #05 shows chunkier bodies. v2 uses chunky limbs: thin limbs read as sketchy at small sizes. |
| Captions | One word at a time, white + black outline, y=1250 of 1920, 88→100% pop | Sans 36–48 px, white + black outline, bottom-centre, 1–3 words per label, 0.1–0.5 s each | MATCH on placement and outline. Font name in the study is a display face; our tool only read "Sans" — font name is the study's claim, not our measurement. |
| Music | Bed about 20 dB under voice, always present | Tool measured music in 1 of 6 videos only | MISMATCH — likely a tool measurement gap, not a fact about the videos. v2 keeps a quiet bed as the default. |
| SFX | About 8 hits per 10 s | 73–95 signal candidates per video (unconfirmed) | ROUGHLY CONSISTENT — 8 per 10 s over 65 s is about 52 hits; our candidates are unconfirmed signals, so do not treat the counts as verified. |
| Script | Paradox first line, escalation, pivot, twist last second, ~4 words/s | Hook in first 5 s, Problem → But → twist → payoff, ~2 words/s by our word count | MATCH on structure. Delivery speed differs: our ~2 words/s came from caption counts; the study's ~4 words/s is its own measurement. v2 uses the study's pace for new scripts. |
| World | Dense, ornate, inked, painted textures | Detailed world with perspective, texture, shadows, day/night light | MATCH on appearance. v2 renders this look as high-quality 2D illustration. |
| Story topics | True stories, odd facts, history, science | Same: cart vs army, mine salting, roller coasters, Mongols, pirates, pyramid | MATCH. |
| Views | Top videos 10–35 million | Our #01: 11.1 million; #03: 15.0 million by download metadata | MATCH — the decoded videos are among the channel's biggest. |

## What v2 takes from this research (and only this)

1. The character spec above (big head, thick outline, chunky limbs, 16 faces) replaces v1's spec.
2. The camera flight above (new composition every ~2.1 s, fast move then drift, at most 2 hard cuts) replaces v1's slow push-in per shot.
3. The 7 motion layers, at least 4 per shot, replace v1's "camera moves, character moves" vagueness.
4. The script pace (~4 words per second) and the paradox-first-line structure replace v1's slower script guidance.
5. The caption pop (88→100%) and the music-bed level (about 20 dB under voice) are new in v2.
6. Nothing is copied from the channel: no story, no script, no character, no title, no exact shot order. Only the style grammar is studied.
