# SHORTS EXPORT

## Settings

| Parameter | Value |
|---|---|
| Resolution | 1080 x 1920 (9:16) |
| Frame rate | 30 fps |
| Video codec | H.264, CRF 18-20, yuv420p |
| Audio codec | AAC, 128-192 kbps, 48 kHz |
| Loudness | about -14 LUFS, true peak < -1 dBTP |
| Container | MP4 (faststart) |

## Lengths

- 15-30 s: comedy, quick fact.
- 30-60 s: explainer (our main format).
- 60-90 s: story.

## Naming

`<series>_<episode>_<slug>_<version>.mp4`
Example: `procrastination_ep01_why-you-delay_v01.mp4`

## Checklist

- [ ] Hook visible in the first second.
- [ ] Captions inside the safe area.
- [ ] No black frames at the start.
- [ ] Audio not clipped.
- [ ] Final frame holds 0.2 s.
- [ ] Thumbnail/cover frame chosen.

## ffmpeg reference

```
ffmpeg -y -i input.avi -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p
  -c:a aac -b:a 160k -movflags +faststart output.mp4
```
