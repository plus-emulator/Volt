# The inventory copies itself only for a reader

Accepted on 1 January 2027.

PlusEMU sends a packet of its own for each piece of furniture that leaves the inventory. A market offer of 500 pieces is 500 packets. The inventory copied all its furniture for each of them, and an open window stacked all of it again.

A reader of `furniture` still gets a snapshot that never changes. The inventory notes that somebody holds it and makes a copy at the next change. Changes that nobody reads in between share one copy. `find` looks up one piece without a snapshot, so it causes no copy.

`followOwnedFurniture` gives windows and plugins the newest snapshot at most once in 16 milliseconds. It uses a timer and not the next frame, because a browser draws no frames in a hidden tab, and a plugin there must still learn of a change.

With 20,000 pieces in the inventory, a market offer of 500 took 3.4 to 3.9 seconds of script with the window open, and now takes 31 to 34 milliseconds.

# A floor plan has at most 256 tiles on a side

Accepted on 1 January 2027.

The floor plan is a grid as wide as its longest row. One long row and many short ones describe a grid of hundreds of megabytes in a packet of 64 KB. The client now refuses a plan with a side of more than 256 tiles and reports the error.

One text in a packet holds 65,535 bytes, so a square plan can have sides of at most 255 tiles. The largest models that PlusEMU brings are 69 tiles wide and 68 tiles long. A hotel with a longer and very narrow room has to raise `LONGEST_SIDE`.
