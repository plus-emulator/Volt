# A virtual list says how it keeps its place

Accepted on 1 January 2027.

Most virtual lists keep their first row in view where it is when rows above it change. `firstPosition` only says at which row such a list opens.

A list of messages sets `isFollowingEnd`. It opens at its end, stays there while new messages arrive, and otherwise keeps the last row in view. Only the past chat and the conversations do this. Before, a list followed its end when its caller passed a first position, also when that position was the top.

# A virtual list keeps the focused row

Accepted on 1 January 2027.

A virtual list builds the rows in view, and also the row that had the keyboard focus last with one row on each side of it. So the focus stays on its row while the player scrolls, and the Tab key finds the next row and scrolls to it.

The list puts its rows into the page itself with `placeRows`. Solid moves rows that stay when many new ones come before them. A moved row loses the focus in Safari, and Chrome scrolls back to it. `placeRows` only removes and adds.

The rows are a real list. Each row gives its place and the length of the whole list, because a screen reader sees only the built rows.
