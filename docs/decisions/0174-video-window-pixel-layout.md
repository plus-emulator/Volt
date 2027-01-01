# The video window counts its opening layout in pixels

Accepted on 1 January 2027.

The official window opens with a list of 278 px beside the video. It shares the width 66 to 34 only after the player resized it. A style query finds the opening width, 718 px, which is the width in `VIEWER_RULES` without the two margins.

The size of a window is in pixels, so this width and the list are in pixels too. In `rem` they matched only at a browser font size of 16 px, and every other player got the resized layout from the start. Change the number together with `VIEWER_RULES`.
