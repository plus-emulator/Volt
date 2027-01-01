# A floor plan has at most 256 tiles on a side

Accepted on 1 January 2027.

The floor plan is a grid as wide as its longest row. One long row and many short ones describe a grid of hundreds of megabytes in a packet of 64 KB. The client now refuses a plan with a side of more than 256 tiles and reports the error.

One text in a packet holds 65,535 bytes, so a square plan can have sides of at most 255 tiles. The largest models that PlusEMU brings are 69 tiles wide and 68 tiles long. A hotel with a longer and very narrow room has to raise `LONGEST_SIDE`.
