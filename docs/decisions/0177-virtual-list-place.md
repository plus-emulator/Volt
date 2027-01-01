# A virtual list says how it keeps its place

Accepted on 1 January 2027.

Most virtual lists keep their first row in view where it is when rows above it change. `firstPosition` only says at which row such a list opens.

A list of messages sets `isFollowingEnd`. It opens at its end, stays there while new messages arrive, and otherwise keeps the last row in view. Only the past chat and the conversations do this. Before, a list followed its end when its caller passed a first position, also when that position was the top.
