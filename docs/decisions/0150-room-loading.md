# A new room is built in portions before it is drawn

Accepted on 1 January 2027.

Furniture of a new room was composed in one frame, however many pieces came. In a full room that frame was the longest of the room change. Decision [0039](0039-drawing-in-portions.md) had already spread the upload. Portions of composing did not help then, because every portion dressed and sorted the whole room. New sprites now go into the sorted list in place, so a portion costs what it adds.

## The first build

A room change starts a first build. It begins with the first piece whose art has arrived. The first frame composes for up to 6 ms, each later one for up to 12 ms. While the build lasts nothing is drawn, so the canvas keeps its last picture. That picture can be the bare floor, because a hotel sends the floor before the furniture. The first build ends when every piece with art is composed, and after 100 ms at the latest. It never waits for art that still loads, and it does not start again before the next room change.

Drawing the half-built room was tried. The complete room then came later, because each extra picture costs time.

## Afterwards, every second frame draws

New furniture in a shown room is composed for at most 6 ms. If pieces still wait, that frame draws nothing. The next frame spends 2 ms on more pieces and then draws, so a stream of furniture cannot hold the picture. A frame that composed the last waiting piece but used up its time also leaves the drawing to the next frame.

A piece that is already in the room never waits. It is composed in the frame in which it changes.

## A limit on waiting art

A frame that must draw has to upload all art that waits. Without a limit, all furniture that arrived after the floor was uploaded in one frame: 4.9 million pixels for 300 different pieces.

So the atlas counts the pixels that wait:

- New pieces are composed only until the waiting pixels reach the limit of one frame. An art counts once per room.
- A frame that must draw passes the 8 ms deadline of 0039 only while at most twice the limit waits. Otherwise the picture waits and the upload goes on in portions.

The deadline is passed only in a room that already has a picture. The first picture of a room always uploads in portions.

The frame after an unfinished upload must draw too. So the last frame of an upload is longer than the others: 196,608 pixels instead of 98,304 when 300 different pieces arrive, and 262,144 when composing is slow. Without this rule the long frame is gone, but 560 different pieces that stream in show 1 picture instead of 36.

The limit follows the speed of the last upload: what it would upload in 8 ms, but at least 131,072 and at most 524,288 pixels. A fixed limit made a fast device wait: a room of 560 different pieces took 63 frames instead of 14. Now it takes 18. The upper bound is there because browsers round their clocks, and a short upload can look as if it took no time.

Art that still waits when the player leaves the room is dropped. Before, the floor of the next room appeared only after the rest of the old room was uploaded: 47 frames in a room of 300 different pieces, now 1. The dropped art keeps its place in the atlas until the atlas starts again. A player who goes through a room without any furniture or avatar and returns uploads the whole first room again, 51 frames instead of none. We accept that, because a room without even the player's own avatar is rare.

These frame counts come from a run of the real scene and renderer with a counted WebGL context, not from a device.

## The sorted list changes in place

Sprites are ordered by depth, then by the number of their owner. A wall piece comes after the floor piece of the same number. When at most 15 of 100 pieces change, their old sprites leave the list and the new ones are merged in. When the number of sprites stays the same, only the part between the first and the last changed place moves; otherwise everything behind the first changed place moves. Removed furniture, new dress and larger changes sort the whole room. A highlight that pulses or a transparency that fades exchanges only the sprites of its own holder, see [0053](0053-update-cost.md).

Larger changes include animations. When more than 15 of 100 pieces change their picture at once, the list is built anew for every such change. That breaks our rule to keep arrays for furniture that stayed the same. It is allowed here because it is faster: 0.26 ms instead of 0.47 ms with 400 of 2,000 pieces.

## A room that was left has no sprites

The canvas keeps the picture of the old room until the new one is drawn. The scene forgets its sprites at once, so the pointer does not find furniture of the old room.

## What it gains

We changed between two rooms whose art was loaded, with the furniture 60 ms after the floor, in Chromium without a graphics card. Old and new build took turns. The numbers are medians with the range.

| Room         | Processor slowed | Longest script of a frame            | Room complete                             |
| ------------ | ---------------- | ------------------------------------ | ----------------------------------------- |
| 410 pieces   | 4 times          | 19.9 (16 to 27) → 12.9 (10 to 17) ms | 42.7 (33 to 64) → 46.9 (39 to 64) ms      |
| 410 pieces   | 6 times          | 30.4 (24 to 52) → 15.7 (13 to 37) ms | 88.8 (54 to 241) → 61.0 (48 to 139) ms    |
| 1,896 pieces | not slowed       | 13.5 (11 to 25) → 8.7 (7 to 15) ms   | 30.0 (21 to 42) → 37.1 (28 to 56) ms      |
| 1,896 pieces | 4 times          | 66.6 (58 to 98) → 28.3 (24 to 40) ms | 269.6 (196 to 379) → 120.6 (95 to 146) ms |

Rooms of 410 pieces had 24 visits per build, rooms of 1,896 pieces 16. On a fast processor a large room is complete about half a frame later. Fifteen pictures of three rooms, taken also after furniture was added, moved and removed, are the same pixel for pixel.

The first room's script grows by 1.5 KB and stays within its budget.

In a running hotel we changed between two rooms of about 2,000 pieces, 12 times per build, with the processor slowed 4 times. The longest script of a frame went from 59 (40 to 118) to 44 (26 to 52) ms.

The five scenes of `pnpm benchmark`, six runs per build in turn, in the same browser. Medians with the range. Every scene stays within the spread:

| Scene                     | Script per drawn frame                       |
| ------------------------- | -------------------------------------------- |
| Small room at rest        | 0.48 (0.46 to 0.54) → 0.52 (0.46 to 0.55) ms |
| Full room at rest         | 0.73 (0.70 to 0.75) → 0.75 (0.70 to 0.86) ms |
| Full room being dragged   | 0.38 (0.37 to 0.39) → 0.39 (0.37 to 0.40) ms |
| Crowd walking and dancing | 0.70 (0.67 to 0.78) → 0.68 (0.63 to 0.75) ms |
| Changing rooms            | 1.11 (1.07 to 1.24) → 1.17 (1.08 to 1.24) ms |

After a forced collection the scenes hold 0.1 to 0.3 MB more memory, for example 7.9 instead of 7.7 MB in the full room.

## Left out

Numbers instead of objects for floors, fewer objects per composed piece and a separate writer for the draw list were built and not kept. They showed no measured gain.
