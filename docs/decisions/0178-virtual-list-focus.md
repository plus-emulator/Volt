# A virtual list keeps the focused row

Accepted on 1 January 2027.

A virtual list builds the rows in view, and also the row with the keyboard focus and one row on each side of it. So the focus stays on its row while the player scrolls, and the Tab key finds the next row and scrolls to it.

The list lets go of that row when the focus moves out of the list. The Tab key then comes back to the first row in view. The row stays when only the browser window loses the focus.

The list puts its rows into the page itself with `placeRows`. Solid moves rows that stay when many new ones come before them. A moved row loses the focus in Safari, and Chrome scrolls back to it. `placeRows` only removes and adds.

The rows are a real list. Each row gives its place and the length of the whole list, because a screen reader sees only the built rows.

A virtual grid uses the same `BuiltRows` for its cells. Each cell names its own row and column in the grid, so a cell that is built away from the others stays at its place. Safari then lays out every row above the lowest built cell, so a virtual grid is for lists below about 5,000 rows. A longer list uses `VirtualList`.

The rows of a Wired table are `tr` elements in a virtual grid. A browser gives a `tr` inside a list item no table role, so a screen reader would find no rows and no cells. `hasTableRows` builds `div` wrappers for that table and no list. The wrappers tell no place, so the table gives its number of rows and each row gives its own place. A heading row counts as the first row. The name of the table is a hidden `caption` and not an `aria-label`. Chrome takes a table with one column, no headings and no caption for a layout aid, and then a screen reader finds no rows and no cells in it.
