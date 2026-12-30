# Shapes on colour pages

A page with the layout `default_3x3_color_grouping` shows one cell per shape and the colours of the chosen shape beside it, as the official layout `layout_default_3x3` with its `colourGridWidget` does.

`pack:assets` writes `furniture-colors.txt`: for each kind of furniture whose class name has a `*` colour number, the last part colour of the furniture data that is not white. The official client shows that colour as the square. The client loads the file, 4.9 KB with gzip, only when a colour page opens. `furniture-names.txt` belongs to the first room, so the colours are not in it.

The cell of a shape shows its white offer when there is one, because `ffffff` and `fffffe` both mean white in the furniture data. A hotel that has not packed its assets again gets an empty file and sees every offer as its own cell.

The official layout places the item grid at the full page width under the colour grid. The item grid is 178 pixels wide so that both are visible; this is the one measure that the layout file does not give.
