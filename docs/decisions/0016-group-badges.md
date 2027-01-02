# The client draws group badges itself

Accepted on 29 December 2026.

PlusEMU serves no pictures of group badges, only a code such as `b06054s06114s04048`. Every piece in it names a part, a colour and one of nine places. Volt draws the badge from these pieces, and so do we.

`group-badge.volt` holds all parts in 23 KB. It loads with the first group badge, together with the badge kit, in which the hotel says which drawings belong to a part. The badge editor of the official client multiplies each colour channel, divides by 255 and rounds, so white keeps its value. We do the same. Volt divides by 256 instead, which makes a badge up to two steps of 255 darker. The second picture of a part keeps its own colours and lies at the place of the first.

The hotel sends the look of a group with each piece of its furniture. Furniture therefore changes when the hotel sends it again, not when a group panel opens.

A forum terminal wears the badge on a slanted board. As in the official script, the badge grows to the width of the board, becomes a tenth taller and leans by half a pixel per pixel, without smoothing. Until the badge is there, the board stays white.

The card, the inventory, trades and placing show furniture with its own pictures: a group badge, a shown badge, a photo or the clothes of a mannequin. Only the card of a billboard stays without its image, which can be larger than the screen.
