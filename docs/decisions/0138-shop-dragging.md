# Wallpaper, floors and landscapes are tried on before they are bought

Accepted on 1 January 2027.

In the official shop a player drags any single piece of furniture into the room, and is asked to buy it there. We do the same for floor and wall furniture, wallpaper, floors and landscapes.

A decoration counts as dropped anywhere on the floor or on a wall. The room then shows the new look while the shop asks. The other two parts of the room keep their look. The old look comes back when the player refuses, cannot pay or the purchase fails. After the purchase we apply the bought item, unless the room already has that look.

`RoomShell` in `scene` owns the choice. It holds the look that is being tried and lays it over the look that the hotel sent. The world knows nothing about it, because the hotel does not know it either. Starting or ending a try builds the walls and the floor once, as a change by the hotel does. Nothing runs while the player thinks.

`carry-offer.ts` holds all rules for dropping an offer. It loads with the first drag, and not with the first room.

While the player carries a decoration, its icon stays at the pointer, also over a wall. The official client hides the icon over a wall, because it hangs an object there. Nobody can see that a decoration hangs there, so the icon is more use.
