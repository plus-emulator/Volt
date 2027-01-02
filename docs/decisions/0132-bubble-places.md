# Bubbles take their places as in the official client

Accepted on 31 December 2026.

- **Pointer.** Every bubble with a name has a pointer, and it follows the speaker who walks away. The follower runs in a drawn frame only. A style keeps its pointer inside the bubble, so the bubble limits the place of the speaker to its own width and writes a style only when that value changes. A speaker who walks beside the bubble writes nothing.
- **Place of a new bubble.** It starts above the speaker and moves towards the bubbles near it, so that neighbours stand in one column. The speaker stays within its width. Outside a phone it may leave the edge of the screen. On a phone it stays inside, because a phone has no room beside it.
- **Two bubbles that touch.** They step aside when they overlap by 30 px or less. Otherwise the older one rises.
- **Line by line.** A bubble keeps 85 px on its left and 190 px on its right. Each rise leaves an empty line, so a silence stays visible between two lines.
- **Overlap.** Each style says how much of its picture other bubbles may cover. The packed stylesheet passes these numbers in `--stacking`, and the bubble reads them once when it is measured.

The numbers come from the official script. The official script moves the bubbles a few pixels per frame until none overlap. Ours works out the end of that movement once, because nothing may run while the room is idle.

Left out: the official script also pulls bubbles towards each other by less than one pixel at each rise. We could not see it.
