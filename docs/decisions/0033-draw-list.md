# A frame redoes only the work for sprites that changed

Accepted on 29 December 2026.

Every animation step used to compose, sort and write every sprite of the room. In a room with 3,000 pieces of furniture about one sprite in six changes per step.

## A sprite object stands for its picture

Sprites never change after they are made. A layer that shows the same picture keeps its sprite object, so the same object means the same picture. The draw list relies on this: it leaves the entry of a sprite alone when the same object comes at the same place. Code that changes how a sprite looks must return a new object.

While a lamp shines, an entry also holds the shape that catches the light and its number among the blockers. Both must be the same as before, so the lamps hand out the same shape object as long as the furniture or avatar keeps its sprites.

## Layers without art keep an empty sprite

Some animation frames have no art for a layer. The layer then still has a sprite, without images. The number of sprites stays the same, so the depth order of the last frame is nearly right for the next one and sorting it again is cheap.

## One batch without instances

The draw list goes to the graphics card as a texture with six texels per entry. The vertex shader reads the entry of each vertex, so sprites with the same blending are one plain draw without instances and without vertex buffers.

Browsers without a usable graphics card draw in software, and that renderer treats each instance as a separate draw. In software the texture made a frame four to five times faster in crowded rooms, with the same pixels. Four vertices per sprite in a buffer were equally fast, but needed four times the bytes for every change. There is one path for all players.

## On a real graphics card

The owner ran the benchmark once before and once after these changes, on a GTX 1080 with a 200 Hz display. The window was probably narrower in the first run, so small differences are noise.

| Trial              | Script per drawn frame before | After   |
| ------------------ | ----------------------------- | ------- |
| Small room at rest | 0.71 ms                       | 0.51 ms |
| Full room at rest  | 2.19 ms                       | 0.75 ms |
| Full room dragged  | 0.42 ms                       | 0.16 ms |
| Crowd              | 0.99 ms                       | 0.78 ms |
| Changing rooms     | 1.40 ms                       | 1.18 ms |

One frame in 789 was dropped while changing rooms, and none in the other trials. Draw calls stayed at 4 and textures at 8 to 16 MB. The frame time was the display's limit of 5 ms in both runs, so it does not show how much time the graphics card has left.

JavaScript memory after changing rooms read 44.6 MB, and 35.6 MB before. We measured the same rooms again in a test browser with a forced collection. Both renderers then kept 3 to 5 MB, after 12 room changes as after 180, so the difference is garbage that was not collected yet.

He also ran it once on an iPhone with an Apple graphics card, Safari 27.4, a 60 Hz display and a pixel ratio of 3.

| Trial              | Script per drawn frame | 95% frame time  | Dropped frames |
| ------------------ | ---------------------- | --------------- | -------------- |
| Small room at rest | 0.77 ms                | 16.8 to 16.9 ms | 0 of about 480 |
| Full room at rest  | 1.66 ms                | 16.8 to 16.9 ms | 0 of about 480 |
| Full room dragged  | 0.74 ms                | 16.8 to 16.9 ms | 0 of about 480 |
| Crowd              | 1.71 ms                | 16.8 to 16.9 ms | 0 of about 480 |
| Changing rooms     | 1.32 ms                | 24.6 ms         | 12 of 270      |

The first four are at the display's limit. Draw calls were 4 and textures 8 to 16 MB, as on the PC. Rooms opened in 58 ms, the slowest in 67 ms.

## The atlas plans before it uploads

Each room change had one long frame, in which most of the art of the new room arrives. The atlas ran full at one page, started again, ran full again and then grew, and it read and uploaded the pixels every time. Now it only assigns places while the draw list is filled. It creates the texture and uploads the pixels when everything has a place.

We changed rooms as the benchmark does, in 11 alternating rounds. The script of the longest frame fell from 41 to 24 ms in Chromium with the processor slowed four times, and from 15 to 11 ms in Playwright's WebKit. Rooms did not open later. What remains is mostly turning colour indexes into pixels, and other ways to write that loop were not faster. The time on the graphics card of a phone was not measured.

## Left out

Sprites outside the view are still written. After the changes above, writing costs too little to pay for a new list whenever the view moves.
