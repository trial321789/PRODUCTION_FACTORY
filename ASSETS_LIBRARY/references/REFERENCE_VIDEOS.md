# REFERENCE VIDEOS — staging-study sources

Measured references for camera/style studies (see
`ANIMATION_BRAIN/PRODUCTION_INTELLIGENCE/CAMERA_ANGLE_LIBRARY.md` staging-study method).
Log entries here when a reference is identified; record what was verified
(metadata/description vs viewed frames) honestly.

## R1 — Tutorial identifying the style target (identified 2026-12-27)

- **Title:** How to Make Viral Stickman Animated Shorts Using FREE AI TOOLS (NO CLAUDE CODE)
- **Channel:** Mark Ai Guy (@Markaiguy, ~110K subscribers at audit)
- **URL:** https://www.youtube.com/watch?v=-fgNFJCQZGk (user share link resolved to this)
- **Length/views at audit:** 12:24 · 2,099,397 views (will change)
- **Method shown:** ChatGPT (ideas/scripts/prompts) → Google Flow / Omni Flash
  (image-to-video, 10-second clips stitched into a story) → ElevenLabs
  voiceover → CapCut editing/captions. Explicitly **NO CODING**.
- **GitHub skill/repo:** **None.** Full description checked — no GitHub link.
  The "master prompt" is gated: viewers comment `MARK AI GUY` to receive it.
- **Style target:** Rick's Clips-style — animated 2D stick characters in
  3D-style animated scenes/backgrounds, connected clips, AI narration,
  captions, sound effects, for Shorts/Reels/TikTok.
- **Role in our base:** style-target confirmation only, **not** a skill
  source. Our measured rules for this exact style already come from
  stronger code-based sources: nobiurbhai's 7 decoded Rick's Clips-style
  breakdowns + camera recipes (MIT, `ANIMATION_BRAIN/vendor/nobiurbhai-stickman-animation-skills/`)
  and the claude-3d-animated-shorts skill (MIT). The tutorial's prompt-based
  AI-video-clip method is the opposite trade-off (character drift, no exact
  text/numbers, per-clip credits) vs our deterministic code pipeline.
- **Verification note:** metadata + full description read via page data.
  Frame inspection was blocked by a YouTube ad during audit; no visual
  claims are made from frames here.

## R2 — TikTok stickman guide post (link received 2026-12-27, content NOT verified)

- **User link:** https://share.google/Gu9YDDlruiLrU9yJ9
- **Resolves to:** TikTok post `7704709916442889486`
  (https://www.tiktok.com/watch/7704709916442889486)
- **Indexed title (from Google Images resolution):**
  "Stickman Animation Ideas: Simple Stickman Animation Guide | TikTok",
  cover image 1080×1920 JPG.
- **Access attempts 2026-12-27 (all failed from this machine):**
  in-app browser (connection timed out, chrome-error page), fetch of
  watch page + oEmbed endpoint (transport error), curl of watch page and
  cover image (timeout, exit 28, 0 bytes), Bing/DuckDuckGo ID search
  (no useful result / bot challenge).
- **Status:** UNVERIFIED beyond title + cover dimensions. Author,
  caption, duration and motion content unknown. Do not cite its camera
  rules or style as measured until the content itself is available.
- **To verify:** user to supply the downloaded video file (or screen
  recording), or the creator's @handle link that also opens outside
  the TikTok app. Then log frames/shots per the staging-study method.

## R3 — Instagram stickman explainer reel (link received 2026-12-27, frames VERIFIED)

- **URL:** https://www.instagram.com/reel/DgusLpsv7AZ/
- **Creator:** stickmans.explain (embed profile: 37 posts, ~11K followers)
- **Caption (creator's own):** "I wouldn't survive a day in North Korea 😩"
  #animation #stickman #viralreels #instagram #unitedstates
- **Engagement at audit:** 106.6K likes, 405 comments. Posted December 9 (year not stated in extracted text).
- **Duration:** 49.8 s (player metadata). Audio: "Original audio" (not listened to — browser muted; voice/music content unverified).
- **Frames verified by seeking in the logged-out web player** (login popup dismissed; 80% seek returned the 45% frame — player range limit — so 2 distinct frames confirmed):
  - **~10% (medium interior):** big-round-head cartoon kid (blue shirt, closed smiling eyes, small open mouth) at a table with teapot and food bowl; red polka-dot curtain, framed picture, patterned wallpaper; window shows a night apartment block. Caption burned in: "WATCHING A".
  - **~45% (extreme low close-up insert):** cropped torsos of two grey-uniformed authority figures (buttons, belts, moustache on one), glowing round lights/flashlights low in frame, boots on a mat, snowy steps. Caption: "THE STAIRS." Dark blue night palette.
- **Observed style/camera traits (from those frames only):**
  - Characters: oversized round heads (~half the figure), minimal ink faces, flat-colour bodies, thick dark outlines — matches the Rick's Clips-family standard in our inherited specs.
  - Sets: painterly detailed backgrounds (wallpaper, curtains, window city view, props) — not flat voids.
  - Camera: strong scale alternation between sampled frames seconds apart (medium interior → extreme low insert); subjects cropped boldly at edges in the insert.
  - Captions: bold white text with black outline, lower third, one/two words visible per frame (word-by-word narration style).
- **Role in our base:** first **actual Short film** received as a staging reference (R1 was a tutorial about the style; R2 remains unverified). Full shot-by-shot measurement (1 fps contact sheet + narration timings) not yet done — that is the next step if this reel is chosen as a primary staging-study source.
- Still wanted: 1 Rick's Clips original Short link for the exact channel study (see ASSET_NEEDS A7).

## Still needed

- 1–2 actual Rick's Clips Shorts (the films themselves, not tutorials)
  as links/files the user likes, for measured staging studies
  (shot timing, FOV, pitch, moves) per CAMERA_ANGLE_LIBRARY method.
  User to supply. See ASSET_NEEDS.md item A7.
