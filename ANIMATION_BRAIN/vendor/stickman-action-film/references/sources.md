# Sources and licences

Read this before you bring any sound, music, font or picture into a film that will be posted.

1. [The rule](#1-the-rule)
2. [What is in this project](#2-what-is-in-this-project)
3. [The credit you have to give](#3-the-credit-you-have-to-give)
4. [Where to get more recordings](#4-where-to-get-more-recordings)
5. [Libraries that were checked and not used](#5-libraries-that-were-checked-and-not-used)
6. [Bookkeeping](#6-bookkeeping)

## 1. The rule

A film that is posted needs three rights: use, change (cutting, pitching, layering) and commercial use (ads count). A *project folder or a web
page that is passed on* needs a fourth: handing on the sound files themselves. Most "free" libraries stop there.

| Licence | Use it? |
| --- | --- |
| CC0, public domain | yes, no credit needed |
| Own recording | yes |
| CC BY | yes, with title, creator, link, licence and what was changed |
| "Licensed: ..." | what your agreement says; put the text into the licence field. If it forbids passing files on, keep them out of public repositories |
| NC (non-commercial), ND (no changes), SA (share alike), Sampling+ | no |
| "Royalty free", "no copyright", "free download" without a text | no. It is not a licence |

`tools/add-sound.mjs` and `tools/add-music.mjs` enforce this and refuse what does not fit.

## 2. What is in this project

- **265 sound effects from 219 recordings, all CC0.** 173 have their page on freesound.org (171 came through the FSD50K data set, which states
  the licence of every clip; 2 through the Sonic Pi sample set), 46 come from the USC Optical Sound Effects collection on the Internet
  Archive: film-studio effects from the 1930s on, given to the University of Southern California.
- **Score:** composed for this film. Instruments: VSCO 2 Community Edition, Versilian Community Sample Library, War Tuba, two Sonic Pi
  samples (all CC0). Choir: VocalSet (CC BY 4.0).
- **Lettering** is drawn by the program, no font file. **Pictures**: none, everything is painted live.
- Every file with title, creator, address and licence: `film/LICENSES.txt`, for programs `film/data/credits.json`.

## 3. The credit you have to give

As soon as `score_choir.mp3` is heard, also in the starter film, this belongs in the description of the video:

```
Choir voices: VocalSet by Julia Wilkins, Prem Seetharaman, Alison Wahl and Bryan Pardo,
https://doi.org/10.5281/zenodo.1193957, CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/),
re-pitched, layered and mixed.
```

Without the choir part no credit is required; naming the libraries is still good manners. If you replace the score, change the line `credit` in
`film.json` too: it appears in the page.

## 4. Where to get more recordings

First look at what is there: `node tools/check.mjs sound --unused`. Speed (`r` .8 to 1.25), a filter and another partner turn one recording into
three. Then, in this order:

1. **Record it.** A phone, a quiet room, a pillow, leather gloves, celery and nut shells (bones), a heavy coat (cloth, cape), gravel in a
   tray, a wet towel on tiles (body hits). Several takes, close, no music in the room. Licence "Own recording".
2. **freesound.org**, by the person themselves (free account): search with the filter *Creative Commons 0*, download the file, hand it over with
   its address. The site bars automated searching, so an assistant should not do it.
3. **Internet Archive, USC Optical Sound Effects Library** (https://archive.org/details/usc-sound-effect-archive). Volumes such as
   `SSE_Library_FIGHT`, `SSE_Library_EXPLOSIONS`, `SSE_Library_ELECTRICITY`, `SSE_Library_DESTRUCTION`, `SSE_Library_SWOOSHES`,
   `Red_Library_Fights`, `Red_Library_Crashes`, `GOLD_TAPE_43_Seismic_Effects`. **Check the licence tag of each volume** (CC0); skip volumes
   without one and files named after films or studios. Each file holds several takes, often with a spoken slate in front: cut one take.
4. **FSD50K** (https://doi.org/10.5281/zenodo.4060432): 51,000 Freesound clips as an archive of 24 GB. `FSD50K.metadata.zip` (7 MB) lists title,
   tags, uploader and licence of each one, so you can choose before you load anything. Do not fetch hundreds of single clips with a program:
   after a few hundred requests the server closed itself to the whole network it came from. Respect such a block, do not go round it.
5. **Instruments** for a score: https://github.com/sgossner/VSCO-2-CE, https://github.com/sgossner/VCSL,
   https://github.com/sfzinstruments (read the licence of each instrument).

Good takes start sharply, are dry, have no music, speech or birds behind them and are not already compressed flat.

## 5. Libraries that were checked and not used

As of December 2026; read the current terms before you rely on this.

| Library | Why not |
| --- | --- |
| Mixkit, 99Sounds, Sonniss GDC bundles | fine inside a finished video, but the licence forbids passing the sound files on |
| Pixabay, Kenney | no access for automated clients; a person may download, then read the licence |
| OpenGameArt, BigSoundBank, Freesound search and API | site rules bar automated clients |
| FreePD | closed |
| Archive.org uploads such as "best of" collections, game or film rips | the uploader has no rights to give |

A track with "free download, credit appreciated" from a video platform is still somebody's property. If the person insists on such music, put it
into the *video* on their responsibility, say so clearly, and leave the file out of anything public.

## 6. Bookkeeping

- Source, creator, licence and date are written **when the file is added**, never afterwards.
- `node tools/licenses.mjs` writes `LICENSES.txt`; `node tools/check.mjs licences` finds files without a source.
- `LICENSES.txt` travels with the page. The build copies it next to the HTML file.
- Say in your hand-over which credit is required and paste it, so nobody has to look for it.
