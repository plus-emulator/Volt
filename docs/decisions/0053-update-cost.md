# An update costs what changed, not what the room holds

Accepted on 30 December 2026.

## One animating piece

The display knows which pieces still change and composes only those. The new sprites of a piece take the places of its old ones in the sorted list. This works because an animation step keeps the number of sprites and their depths. When a depth or the number changes, as on a roller, the new sprites are merged into the list, see [0150](0150-room-loading.md).

A packet that changes a piece costs the same as an animation step. After it the scene looks for a backdrop again. That search passes every floor piece, so it is a plain loop that makes no object per piece.

The lamps keep the shapes within their reach. A piece that only changes its size replaces its own shape there. A piece that changes its place lights the room again.

## A disguise that changes dresses its own holder

While a highlight pulses or a transparency fades, the dresser names the holders that change, and only those pieces get new sprites. A dark area that moves or fades changes the dress of furniture only when it lights the holders near its middle. Then the light of every piece depends on its distance, so the whole room is dressed again.

A pulse goes on at each clock frame, 24 times per second, also when something else in the room changes in between.

## Clouds move twice a second

Views behind windows are built again only when the clouds move, at fixed half seconds of the clock. A cloud then jumps up to 3 pixels. Before, clouds moved at this pace in a quiet room and glided while somebody walked. Now they move the same way in both.

## Layers are runs

A layer names ranges in two sorted lists, one with furniture and one with avatars and tile marks. Before, every step of an avatar copied all furniture sprites into a new list.

The list of furniture sprites changes in place. A layer is therefore valid only until the next update.

## Left out

The draw list still visits every sprite to see that its entry may stay. Entries of furniture could keep their places if avatars had entries of their own, but every avatar would then split the furniture into another draw call. Twenty avatars would need about forty, and the target is ten.
