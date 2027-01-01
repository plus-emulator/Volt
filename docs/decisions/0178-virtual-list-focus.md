# A virtual list keeps the focused row

Accepted on 1 January 2027.

A virtual list builds the rows in view, and also the row that had the keyboard focus last with one row on each side of it. So the focus stays on its row while the player scrolls, and the Tab key finds the next row and scrolls to it.

The list puts its rows into the page itself with `placeRows`. Solid moves rows that stay when many new ones come before them. A moved row loses the focus in Safari, and Chrome scrolls back to it. `placeRows` only removes and adds.

The rows are a real list. Each row gives its place and the length of the whole list, because a screen reader sees only the built rows.

A virtual grid uses the same `BuiltRows` for its cells. Each cell names its own row and column in the grid, so a cell that is built away from the others stays at its place. Safari then lays out every row above the lowest built cell, so a virtual grid is for lists below about 5,000 rows. A longer list uses `VirtualList`.
