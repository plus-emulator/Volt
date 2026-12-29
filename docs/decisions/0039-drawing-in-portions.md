# The atlas uploads in portions

Accepted on 29 December 2026.

After the atlas learned to plan before it uploads, the longest frame of a room change still turned colour indexes of about 300,000 pixels into colours and uploaded them. On the owner's iPhone that frame was too long for 60 frames per second.

## A frame uploads until 8 ms of script have passed

The room canvas gives the renderer a deadline 8 ms after the frame began. The atlas uploads one waiting frame after another and stops at the deadline, but always uploads at least one. Frames that spent their time on the scene therefore upload less. A fixed budget of 4 ms per frame was slower, because it also uploaded in frames that were already full.

## The old picture stays until all art is uploaded

While frames wait, the renderer does not draw and the canvas keeps its last picture. A sprite is never drawn from a place in the atlas that is still empty, so a room never shows holes. The room appears a few frames later than with one long frame, but rooms did not open later in our trials, because the longest frame no longer delays the next ones. A picture for a screenshot uploads everything at once.

We changed rooms as the benchmark does, in 11 alternating rounds, in Chromium with the processor slowed four times. The script of the longest frame fell from 29.7 ms (29.3 ms for the same build again) to 22.3 ms with the fixed budget, and then from 17.5 ms (16.7 ms again) to 12.7 ms with the deadline. The pictures are the same pixel for pixel.

## A full atlas stays full

When the art of a room does not fit into 16 pages, the atlas starts again once at 16 pages to drop frames that are no longer shown. If the art still does not fit, frames without a place are left out, and the atlas does not start again until the room changes or the room needs fewer frames. Before, every redraw created and uploaded all 16 pages again.

## Left out

Expanding the colours in the shader would remove the work instead of spreading it, but it needs a second texture for the palettes, a palette number in each entry and integer textures. Expanding them in the art worker would double the memory of the art the worker sends. Neither was needed to fit the longest frame into the time of a frame.
