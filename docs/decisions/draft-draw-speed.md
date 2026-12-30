# Avatars and the atlas during a room change

Accepted on 30 December 2026.

## At most three avatars get their first pose per update

When the figure art of a room arrives, many avatars are dressed in the same moment, and the next scene update posed all of them in one frame. With 25 avatars that frame took up to 33 ms of script in Chromium slowed four times. Now an update gives at most three avatars their first pose. The others keep waiting, and the scene asks for the next frame at once. An avatar that is already shown is always updated, so walking and dancing never wait.

The limit is a count and not a deadline, because the scene has no clock: it gets the time of the frame only. A first pose takes about the same time for every figure, so a count gives portions of the same size.

We opened rooms of 25 avatars 12 times per round, in 9 alternating rounds in Chromium slowed four times. Frames over 8 ms that were mostly avatar work fell from 9 (4 to 10) to 2 (0 to 4) per round, and the most avatar work in one frame from 14.8 ms (10.8 to 77.5 ms) to 8.1 ms (2.6 to 20.1 ms). Rooms opened in 75 ms against 72 ms, within the spread.

The official client draws a stand-in figure at a lower alpha while the parts of an avatar load. It is not built here, because it does not make a frame shorter: it adds poses in the first frames instead.

## The atlas clears a new texture itself

Firefox fills a texture with zeros before the first upload that covers only part of it, and warns that this may be slow. For the atlas that is 4 MB for each page. The atlas now clears each page of a new texture through a framebuffer, which the graphics card does, and Firefox no longer warns. The draw list texture uploads its whole height when it grows, for the same reason. Other browsers already clear a texture when they make it, so the clear costs them one more pass over the pages, only when the atlas grows.
