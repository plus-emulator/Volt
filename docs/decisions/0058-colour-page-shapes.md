# Shapes on colour pages

Accepted on 29 December 2026.

A page with the layout `default_3x3_color_grouping` shows one cell per shape and the colours of the chosen shape under it, as the official catalog code does: it cuts the item grid of `layout_default_3x3` to 61 pixels and puts `colourGridWidget`, 360 by 91 pixels, 3 pixels below it.

`pack:assets` writes `furniture-colors.txt`: for each kind of furniture whose class name has a `*` colour number, the last part colour of the furniture data that is not white. The official client shows that colour as the square. The client loads the file, 4.9 KB with gzip, only when a colour page opens. `furniture-names.txt` belongs to the first room, so the colours are not in it.

The squares are in the order of the colour number after `*` in the class name, and a colour that repeats has no square. Only a Builders Club shape (`bc_`) shows its white offer in its cell, because `ffffff` and `fffffe` both mean white there. A hotel that has not packed its assets again gets an empty file and sees every offer as its own cell.
