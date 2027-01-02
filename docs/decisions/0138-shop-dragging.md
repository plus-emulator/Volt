# Wallpaper, floors and landscapes are tried on before they are bought

Accepted on 1 January 2027.

In the official shop a player drags any single piece of furniture into the room, and is asked to buy it there. We do the same for floor and wall furniture, wallpaper, floors and landscapes.

A search result can be dragged like a furniture on a page, as in the official shop. The hotel sends the whole offer only after the player chooses it, so the item appears at the pointer when that answer arrives. If the player has let go by then, the next click in the room places the item. The answer does not name its catalogue, so the shop and the Warehouse both receive it, and each shows only the offer that its player chose.

A decoration counts as dropped anywhere on the floor or on a wall. The room then shows the new look while the shop asks. The other two parts of the room keep their look. The old look comes back when the player refuses, cannot pay or the purchase fails. After the purchase we apply the bought item, unless the room already has that look.

`RoomShell` in `scene` owns the choice. It holds the look that is being tried and lays it over the look that the hotel sent. The world knows nothing about it, because the hotel does not know it either. Starting or ending a try builds the walls and the floor once, as a change by the hotel does. Nothing runs while the player thinks.

A drag belongs to the offer that the player pulled out of the shop. It ends, and the room goes back to its old look, when the player chooses another offer, page or group, when the shop closes, when the offer can no longer be bought, and when the player leaves the room. This also holds while the code for the first drag still loads. Without this rule the shop could ask about another offer than the one in the room, or stay hidden for good.

The hotel does not say which furniture a purchase made. It announces new furniture first and confirms the purchase directly after that. So we place the furniture that was announced last before the confirmation. A reward or a trade that arrives while the shop asks stays in the inventory.

The room keeps the tried look after the purchase until the hotel announces that look for the room. Otherwise the old look would show again for as long as the answer takes. If the hotel never announces it, the try ends with the next drag, or when the player leaves the room.

Only the owner of the room can try a decoration. The official client also lets a member of the room's group do it, but PlusEMU applies a decoration only for the owner. A member would pay and see no change. A member can still drag other furniture.

`carry-offer.ts` holds all rules for dropping an offer. It loads with the first drag, and not with the first room.

While the player carries a decoration, its icon stays at the pointer, also over a wall. The official client hides the icon over a wall, because it hangs an object there. Nobody can see that a decoration hangs there, so the icon is more use.
