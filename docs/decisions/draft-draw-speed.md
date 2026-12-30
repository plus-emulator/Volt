# The atlas uploads neighbours together

Accepted on 30 December 2026.

A room change uploaded about 150 frames into the atlas, one call each. Most frames are small, so the cost of each call, not of each pixel, decided the time. In Chromium and in WebKit, 150 calls of about 1,000 pixels took 1.5 ms of script, and the same rows uploaded in a few wide calls took 0.2 to 0.3 ms.

## Frames on one shelf go up in one rectangle

The atlas takes the first waiting frame and the waiting frames to its right on the same shelf, and uploads them as one rectangle. Waiting frames on a shelf always lie next to each other at its right end, because the packer adds frames from left to right and the atlas uploads them from left to right. So the rectangle holds only waiting frames and the empty space under the lower ones, which no sprite reads. The pictures stay the same pixel for pixel.

## A rectangle holds at most 32,768 pixels

The deadline of decision 0039 still decides when a frame stops uploading, and a rectangle is never larger than 32,768 pixels, so the work stays in portions. Sizing each rectangle to the time left before the deadline, by the speed of the last one, was tried. In 11 alternating rounds it dropped more frames than the fixed size, so it was left out.

## What it changed

We changed rooms as the benchmark does, 12 changes per round, at 390 × 844 with pixel ratio 3, in Chromium. Upload calls per round fell from about 1,830 to about 500. In 7 alternating rounds without a slowdown, the script of all uploads fell from 69 ms (46 to 98 ms) to 54 ms (48 to 153 ms) per round, and the upload calls from 19.6 ms to 10.2 ms. In 11 alternating rounds with the processor slowed four and six times, the upload calls took 38 ms against 21 ms and 54 ms against 24 ms. Frames over 8 ms of script and dropped frames did not change by more than their spread: most long frames of a room change build the scene or read art that has just arrived.
