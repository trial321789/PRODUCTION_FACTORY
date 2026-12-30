// Bulk story-building presets for short-form portrait videos.
export const STORY_ENVIRONMENTS = Object.freeze({
  nightStairs: {
    label: 'Night Stairs',
    background: 0x1a1420,
    key: 0xffd9a8,
    fill: 0x8fb8ff,
    exposure: 1.2,
  },
  warmHome: {
    label: 'Warm Home',
    background: 0x2b1b18,
    key: 0xffc477,
    fill: 0xffe8c8,
    exposure: 1.25,
  },
  daylightStreet: {
    label: 'Daylight Street',
    background: 0x9fc6dc,
    key: 0xfff1d0,
    fill: 0x9fc6ff,
    exposure: 1.1,
  },
  horrorHall: {
    label: 'Horror Hall',
    background: 0x090b18,
    key: 0x7e8cff,
    fill: 0x24183d,
    exposure: 1.0,
  },
  comedyRoom: {
    label: 'Comedy Room',
    background: 0xf0d6a4,
    key: 0xfff4d6,
    fill: 0x9fd8ff,
    exposure: 1.3,
  },
});

export const STORY_ACTIONS = Object.freeze([
  'idle', 'notice', 'surprised', 'scared', 'reach', 'wave', 'run', 'recover'
]);

export const PORTRAIT_SAFE_FRAME = Object.freeze({
  aspect: 9 / 16,
  width: 540,
  height: 960,
  captionTop: 90,
  captionBottom: 150,
});

export const STORY_BEATS = Object.freeze([
  { start: 0, end: 1.2, action: 'idle', caption: 'Something feels wrong…' },
  { start: 1.2, end: 2.2, action: 'notice', caption: 'Did you hear that?' },
  { start: 2.2, end: 3.4, action: 'reach', caption: 'Just one look.' },
  { start: 3.4, end: 4.7, action: 'scared', caption: 'NOPE!' },
  { start: 4.7, end: 6.4, action: 'run', caption: 'Run first. Think later.' },
  { start: 6.4, end: 8, action: 'recover', caption: '…maybe it was nothing.' },
]);
