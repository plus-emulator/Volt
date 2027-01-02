# Renting uses one question and one clock

Accepted on 1 January 2027.

A player can rent a space in a room, and furniture that the shop sells for a time.

## A rental is a part of the furniture

The packets of a room and of the inventory already say when rented furniture ends. `rental` in `world` holds the seconds and the moment of the end. It is missing on all other furniture, so no window needs a second list of rentals. A rental never stacks with other copies, because each copy has its own end.

Furniture whose time has not started has seconds and no end. The cards then show the whole time.

## One question for extending and buying out

The furniture card and the inventory open the same question. The price is not in the packets of the furniture, so the client asks the hotel for it when the question opens. The player can agree only after the price came. The packet of the answer has no price. So the hotel remembers which price it showed, and refuses when the price changed after that.

An answer for another question is ignored. So a slow answer never puts its price under other furniture.

## The space says who may build

A renter places furniture inside the space in a room where they have no other rights. The client does not check the tiles: it lets the renter try in the whole room, and the hotel refuses a tile outside the space. The room holds one space of the player, because a hotel gives a player one space at a time.

## The currency of a space

The price of a space is in credits, unless the hotel sends a type of points at the end of the packet. A hotel that does not send it keeps working.
