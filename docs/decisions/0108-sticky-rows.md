# Sticky rows paint a gradient

Accepted on 31 December 2026.

The answer row of a trade sticks to the bottom of its window. With a solid background colour, Chromium drew a hole of the same size above the window: the room and the page were missing there. The hole went away when the row painted the same colour as a gradient.

A sticky row in a window therefore paints its colour with `linear-gradient(colour 0 0)`.
