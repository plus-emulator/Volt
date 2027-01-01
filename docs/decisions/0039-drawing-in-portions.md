# The atlas uploads in portions

Accepted on 29 December 2026.

[0150](0150-room-loading.md) replaces two parts: the scene is built in portions, and a frame that must draw may pass the deadline while little art waits.

After the atlas learned to plan before it uploads, the longest frame of a room change still turned colour indexes of about 300,000 pixels into colours and uploaded them. On the owner's iPhone that frame was too long for 60 frames per second.

## A frame uploads until 8 ms of script have passed

The room canvas gives the renderer a deadline 8 ms after the frame began. The atlas uploads one waiting frame after another and always uploads at least one. It stops when the next upload would pass the deadline if it took as long as the last one. Frames that spent their time on the scene therefore upload less. A fixed budget of 4 ms per frame was slower, because it also uploaded in frames that were already full.

The atlas first stopped only once the deadline had passed, so most frames of a room change ran for 8 to 10 ms: the last upload always went past the deadline. With the forecast, frames of 8 to 10 ms in 8 rounds of 12 changes in Chromium slowed four times fell from 204 to 106, and frames over 8 ms fell from 536 to 419. The machine was busy with other work during that run, so frame times and opening times varied too much to compare. Tightening the deadline to 6 ms, with the scene built in portions of 3 ms, removed most of the same frames but opened rooms 22 ms later (81 ms to 103 ms, median of 10 rounds), because every frame uploaded less.

## The old picture stays until all art is uploaded

While frames wait, the renderer does not draw and the canvas keeps its last picture. A sprite is never drawn from a place in the atlas that is still empty, so a room never shows holes. The room appears a few frames later than with one long frame, but rooms did not open later in our trials, because the longest frame no longer delays the next ones. A picture for a screenshot uploads everything at once.

We changed rooms as the benchmark does, in 11 alternating rounds, in Chromium with the processor slowed four times. The script of the longest frame fell from 29.7 ms (29.3 ms for the same build again) to 22.3 ms with the fixed budget, and then from 17.5 ms (16.7 ms again) to 12.7 ms with the deadline. The pictures are the same pixel for pixel.

## A full atlas stays full

When the art of a room does not fit into 16 pages, the atlas starts again once at 16 pages to drop frames that are no longer shown. If the art still does not fit, frames without a place are left out, and the atlas does not start again until the room changes, even when the room needs fewer frames by then. Before, every redraw created and uploaded all 16 pages again.

## The atlas keeps its texture between rooms

A room change deleted the atlas texture and started again at one page. The next room then filled its draw list at one page, at two and at four until its art fitted, and made a new texture. In WebKit making that texture took 2.5 ms (0.9 to 4.6 ms) of the longest frame of a room change, and a phone's graphics process also has to find and clear the memory, which no script time shows. Now a room change starts at the pages the last room used, rounded up to a power of two, and keeps the texture when that number stays the same. A room that needs more pages grows as before. A small room after a large one keeps the larger atlas until the next change, so the textures of a room change are never larger than the larger of the two rooms.

We changed rooms as the benchmark does, in 8 alternating rounds of 12 changes in Chromium with the processor slowed four times. Textures made per change fell from 1.92 to 0.08, uploaded frames from 172 to 152, and the script of the longest frame from 20.3 ms (12.9 to 26.4 ms) to 18.2 ms (10.0 to 21.4 ms). The pictures of 15 rooms in a row are the same pixel for pixel, and memory stays flat over 60 room changes.

## Left out

Expanding the colours in the shader would remove the work instead of spreading it, but it needs a second texture for the palettes, a palette number in each entry and integer textures. Expanding them in the art worker would double the memory of the art the worker sends. Neither was needed to fit the longest frame into the time of a frame.

Building the scene in portions, with furniture and avatars composed until 4 ms before the upload deadline, did not reduce frames over 8 ms in alternating rounds (3.92 per change against 3.75, and 4.92 against 4.50). Every update still dresses and sorts the whole room, so more updates per change cost more in all. A tighter portion of 3 ms helped only together with the 6 ms deadline, which opened rooms later. Reading art descriptions in the bundle worker was left out because the main thread spends a median of 1 ms (at most 6 ms) on each arriving bundle.

Turning colour indexes into pixels with local variables and one running index took 1.15 times as long as the plain loop, so the loop stays.
