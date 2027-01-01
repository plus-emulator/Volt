# The player opens some furniture panels without the hotel

Accepted on 1 January 2027.

A trophy, a coin, a wrapped gift and every panel that follows its furniture, such as the mannequin, open from what the room already shows. No packet belongs to them. `FurnitureContents` in `world` held them next to the notes, lights and boxes that the hotel opens, and it also remembered what the session had asked for: the sender of a gift, the recycler box and the mystery box.

- **The home.** `createFurniturePanel` in `apps/hotel` holds the furniture panel that the player opened. `world` holds only the contents that the hotel sent.
- **One panel at a time.** A panel that the player opens closes the contents from the hotel, and new contents close the panel. Both close when their furniture leaves the room.
- **What a request remembers.** `ContentsCommands` remembers the sender and the box of a request, because the answer of the hotel does not repeat them. It builds the contents when the answer arrives.
- **Closing.** The interface closes contents with a session command, so the session is the only writer.
- **No flight for an opened gift.** The hotel removes a gift with the same packet as furniture that the player picks up. The controls keep the id of the gift that the player opened until that packet arrives, so the gift does not fly to the inventory.
