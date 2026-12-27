# Video files, upload, publishing

1. [The commands](#1-the-commands)
2. [Which file for which place](#2-which-file-for-which-place)
3. [Flash test](#3-flash-test)
4. [Before you hand it over](#4-before-you-hand-it-over)
5. [What the person needs for posting](#5-what-the-person-needs-for-posting)
6. [The page itself](#6-the-page-itself)
7. [When something goes wrong](#7-when-something-goes-wrong)
8. [How the export works](#8-how-the-export-works)

## 1. The commands

```
node tools/build.mjs
node tools/render.mjs tall --phone       Instagram, TikTok, Shorts: 1080 x 1920, plus a copy under 30 MB
node tools/render.mjs wide               YouTube: 2560 x 1440
node tools/flash.mjs                      flash test of all finished videos
```

Files land in `out/video/`; a name given with `--out` is taken from the folder you are in. Parts of the film: `--from 65 --to 74.9`. Quick look: `--size 720 --crf 26 --preset veryfast` with `--from --to`.
Only the picture: `--no-sound`.

Rendering takes longer than the film lasts. On the PC from 2017: 9 minutes for the 90 s tall video with phone copy, 10 minutes for the wide one
in 1440p. Run it in the background and do something else; finished segments are kept, so the same command continues after a crash. `--fresh`
starts over. Free disk space: about 1 GB for both formats of a 90 second film.

## 2. Which file for which place

| Place | File | Notes |
| --- | --- | --- |
| YouTube | wide 1440p, 60 fps, about 250 MB for 90 s | 1440p gets a better codec than 1080p there, dark scenes with grain stay clean |
| YouTube Shorts, Instagram Reels, TikTok | tall 1080 x 1920, 60 fps, about 160 MB | up to 3 minutes are accepted by all three. Instagram shows 30 fps |
| Sending to a phone, messengers, mail | `...-phone.mp4`, 30 fps, under 30 MB | encoded in two passes to the size limit (`--max-mb 15` for less) |
| Editing on | wide `--crf 12 --preset slow` | then add nothing but titles: grain and bloom are already in |

The tall version is **framed again**, not cut out of the wide one (`78_tall.js`). Never post a cropped wide film.

Instagram compresses hard: upload the 1080 x 1920 file, on a phone switch on "upload at highest quality" in the settings. Let the platform keep
the original sound: music added in the app covers the mix.

## 3. Flash test

`flash.mjs` counts large flashes in the finished picture (rules of WCAG 2.3.1 and ITU-R BT.1702). **Three per second is the limit.** THE LAST
LIMIT has 2 in the wide version and touches 3 in the tall one, at the last blow (85.5 s). If a film fails:

- fewer impact frames in a row (`frame: 1` instead of 3), or `'neg'` frames only at one blow of a series,
- lightning and explosions at least .4 s apart, softer rise (.05 s instead of one frame),
- lower `white` in `GRADE`,
- no hard cut between a very bright and a very dark shot inside a series of flashes.

Put a line into the description even when it passes: "Contains flashing lights."

## 4. Before you hand it over

- [ ] Number of frames = seconds x 60, both sizes right (`ffprobe`); the renderer checks that itself and prints it
- [ ] About -14 LUFS, true peak -1 dB or lower
- [ ] Flash test of each file
- [ ] One contact sheet out of the finished file, not out of the page: `ffmpeg -i film.mp4 -vf "fps=1/3,scale=240:-1,tile=6x5" -frames:v 1 sheet.png`
- [ ] First picture is not black (it becomes the preview) or a poster is delivered: `node tools/frames.mjs <second> --full --cols 1 --width 1920 --out poster.png`
- [ ] The phone copy plays from beginning to end
- [ ] New videos have new names; older ones stay

## 5. What the person needs for posting

Give it ready to copy:

```
<Title>
<one sentence about the film>

Animation, choreography and sound design: <name of the person>, made with code
Contains flashing lights.

Choir voices: VocalSet by Julia Wilkins, Prem Seetharaman, Alison Wahl and Bryan Pardo,
https://doi.org/10.5281/zenodo.1193957, CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/), re-pitched, layered and mixed.
```

The last paragraph only if the score with the choir is heard. **Post nothing yourself** unless the person asks for exactly that.

## 6. The page itself

`out/` is complete: the HTML file, `assets/audio`, `LICENSES.txt`. Three ways to show it:

- **Double click.** Works because the build also stores the sounds as scripts (`assets/audio/pack`). Give the whole folder away, not the HTML
  file alone. Zip it first.
- **Any web server** (GitHub Pages, Netlify, own site): upload `out/` built with `--no-packs`, without `out/video`. No server program needed.
- **Claude artifact:** HTML file as `index.html` plus `assets/audio` without `pack`. At most 256 files per call: sounds first in two calls, the
  page last. Private until its owner shares it.

If only the HTML file arrives somewhere, the film plays with synthetic stand-ins and says so.

## 7. When something goes wrong

| Message | Meaning |
| --- | --- |
| `ffmpeg is needed for this step` | install FFmpeg (Windows `winget install Gyan.FFmpeg`, macOS `brew install ffmpeg`, Linux package manager), open a new terminal |
| `No Chrome, Edge or Chromium found` | install one or set `CHROME` |
| `the graphics card was lost ... those frames were drawn again` | fine, the frames are complete |
| `graphics card gave 0 x 0` or very slow | too many windows, `--jobs 1` |
| `No space left` | delete `out/video/tmp` of older renders |
| colours look washed out | the player ignores the colour tags (BT.709, limited range); compare in a browser |

## 8. How the export works

The page is opened without sound, the clock is set to i / 60 s, the frame is drawn, converted to 4:2:0 by the graphics card and sent with its number
to a small local server that feeds ffmpeg. Segments start at cuts, so no seam is visible. The soundtrack is computed offline with the same desk as
the page and joined at the end without encoding the picture again. Hence: no dropped frames on slow computers, the same picture every time.
