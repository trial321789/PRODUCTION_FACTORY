# SFX by scene — good sound effects, chosen by scene

This file is Part D. Every SFX in a build must come from this table: one
sound per visible trigger, timed to the frame, under the voice. A sound
with no visible trigger is a bad sound. SFX are picked by scene — never
the same sound for everything.

## Measured numbers first (what was actually counted — not verified sounds)

The tool never listened to the audio. Every count below is a signal
candidate from the decode files, marked unconfirmed where it matters.

- **7 decoded videos:** 507 SFX signal candidates in the first 6 videos (whoosh 177,
  ding 99, pop 68, hit 12, the remaining 151 unclassified in the files).
  Per video 73–95 candidates. Mean about 77 candidates per minute of
  video — that is a candidate count, not a verified SFX list.
  Video #07 adds 94 candidates (60 listed in its report: whoosh 23,
  pop 21, ding 13, hit 3).
- **13 Zack Shorts decoded:** 90 SFX candidates in total (whoosh 54,
  ding 21, pop 14, hit 1). Mean **6.9 candidates per video**,
  about 13.5 per minute. Per video: 4, 8, 8, 6, 8, 3, 6, 6, 12, 9, 5, 7, 8.
- **Reference video 69L18XqgIqc:** voice + 31 SFX, **26 of them landing
  on text or sticker pops**.
- **Reference video e_6l6FkDKLQ:** voice + 9 possible SFX, marked
  unconfirmed by the tool.
- **Independent study of the same channel (Ricks Clips style):** about
  **8 SFX hits per 10 seconds**, music bed about **20 dB under the voice**,
  music around **105 BPM**, plucked strings and mallets.
- **Stick-figure skill (repo `artemnovitckii/claude-animation-skills`,
  2,302 stars):** SFX sit under the voice (gain about 0.38). The music is
  a quiet plucked underscore, ducked under the voice, never a loud loop at
  the start.
- **Zack studies:** music about **19 LU under the voice**; final master
  about **-14 LUFS**.

Rule from the numbers: the ear expects a sound about every 1–1.5 seconds
in this style, almost always on a caption pop or a contact. Silence is
allowed only where nothing visibly changes.

## The scene table — pick by scene, not by habit

| Scene | SFX | Timing (exact) | Gain / layering |
|---|---|---|---|
| Reveal / a number appears | Ding (single, bright) | On the word, or 1–3 frames before the stressed word | Under the voice; one ding per reveal, never two |
| Caption pop (word appears) | Pop (short, soft) | Hard on the word's first frame | Quiet; vary the pop pitch slightly so 100 pops do not sound identical |
| Camera move starts / scene change | Whoosh (air movement) | Starts 2–4 frames before the trigger word, peaks as the move settles | Under the voice; whoosh is for the move, not for the caption |
| Impact / slap / smash / hit | Hit / thud (low, short) | Exactly on the contact frame; decaying camera shake on the same frame | Loudest SFX in the mix, but still under the voice; one hit per impact |
| Mechanism locks / switch / bolt | Click / lock (metal, short) + tiny ding | Click on the lock frame; ding 1–3 frames after, on the name | Click dry and close; ding is the confirmation, not a second click |
| Pour / liquid / water | Pour (continuous) + low bubble | Starts on the pour's first frame, ends when the pour stops | Low under the voice; never a loop that outlives the pour |
| Fire / explosion | Whoosh + low boom + crackle | Boom on the ignition frame; crackle fades over 1–2 s after | Boom is the only SFX allowed above the caption pops |
| Tension / suspicion / secret | Low rumble (barely audible) | Fades in over 1–2 s before the beat, cuts dead on the reveal | Felt, not heard — if the listener notices the rumble, it is too loud |
| Footsteps / walking | Footstep (surface-matched: grass, wood, stone) | One step per step, on the foot's contact frame | Very quiet; footsteps stop when the walk stops |
| Money / coins / counting | Coin clink (metal, bright) | One clink per coin, on the coin's landing frame | Bright but short; never a coin sound with no coin on screen |
| Paper / sign / label appears | Paper swish (soft) | On the label's first frame | Softer than a pop; use it only for paper-like labels |
| Door / lid / box opens | Creak / slide (short) | Starts on the opening frame | One sound per opening |
| Crowd / panic / many people | Murmur bed + one gasp | Murmur low under the voice; gasp on the shock frame | Murmur never covers the narration |
| Rain / storm / weather | Rain bed + thunder (far) | Rain bed fades in with the weather; thunder 0.5–1 s after the lightning frame | Rain bed is ambience, not an effect — keep it low and steady |
| Twist / payoff | Ding + whoosh + short silence after | Ding on the payoff word; whoosh on the pull-back; then **0.5–1 s of near-silence** so the payoff lands | The silence after is part of the sound design |
| Nothing visibly changes | **No SFX** | — | Silence is correct here. Do not fill it. |

## Music — by mood, not by habit

Pick the mood from the story, never the same track for every video
(repo `kaomei/stickman-video-director`, 10,743 stars, audio library —
moods listed there, files not copied):

- Meme / comedy / small scheme: light, bouncy, mischievous.
- Warm daily / cafe: soft, warm, slow.
- Horror / pressure / investigation: low, sparse, tense.
- Myth / ancient / epic: grand, slow, ceremonial.
- Pixel / arcade: chiptune, fast, game-like.
- Whiteboard / explainer: clean, electronic, steady.

Music rules (measured): about **20 dB under the voice** (19 LU in the
Zack study), mood shifts at the twist, ends before the video ends, never
a loud loop at the start. If the music is audible over a word, it is too
loud — duck it under that word.

## Timing law (SFX)

1. **SFX lands on the contact, not near it.** A hit 3 frames late reads
   as a mistake. A ding 1–3 frames before the stressed word is the only
   allowed early sound.
2. **One trigger, one sound.** A caption pop gets a pop OR a ding, never
   both at once. A lock gets a click, then a ding after — never two
   clicks.
3. **The SFX table is written from the word timings.** Every row: time,
   sound, on-screen trigger. No row without a trigger. No trigger without
   a row.
4. **SFX sit under the voice.** Gain about 0.38 for effects (stick-figure
   skill value); the voice is always the loudest thing in the mix.
5. **Silence is a sound choice.** After a payoff, 0.5–1 s of near-silence.
   During a secret, cut the music bed. Never fill silence with a random
   whoosh.

## What makes SFX bad (forbidden)

- **The same whoosh on every caption.** If every pop sounds the same,
  the ear stops hearing them — vary the sound by scene (see the table).
- **SFX louder than the voice.** The narration is always on top.
- **Music over the voice.** A loud loop at the start, or music that
  never ducks under a word.
- **A sound with no visible change.** A whoosh, ding or hit where nothing
  moved, popped or hit on screen.
- **Two sounds on one trigger.** Pop + ding + whoosh on the same word.
- **A loop that outlives its scene.** Pour, rain or rumble continuing
  after the pour, rain or tension is gone.
- **SFX copied from the candidate counts.** The decode counts (whoosh 177,
  ding 99, pop 68, hit 12 in the 6 videos) are signal candidates, not a
  verified list — do not treat a candidate count as a sound that was
  really there, and do not copy a count into the SFX table as if it were
  heard.

## SFX QA (add to the delivery check)

- [ ] Every SFX row has a time, a sound and a visible trigger.
- [ ] No SFX without a trigger; no trigger without an SFX row.
- [ ] About 8 hits per 10 s; a sound about every 1–1.5 s; silence only
      where nothing changes.
- [ ] SFX under the voice (gain about 0.38); music about 20 dB under the
      voice; master about -14 LUFS.
- [ ] No two sounds on one trigger; no identical whoosh on every caption.
- [ ] Payoff followed by 0.5–1 s of near-silence.
