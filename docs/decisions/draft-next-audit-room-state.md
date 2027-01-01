# The player opens some furniture panels without the hotel

Accepted on 1 January 2027.

A trophy, a coin, a wrapped gift and every panel that follows its furniture, such as the mannequin, open from what the room already shows. No packet belongs to them. `FurnitureContents` in `world` held them next to the notes, lights and boxes that the hotel opens, and it also remembered what the session had asked for: the sender of a gift, the recycler box and the mystery box.

- **The home.** `createFurniturePanel` in `apps/hotel` holds the furniture panel that the player opened. `world` holds only the contents that the hotel sent.
- **One panel at a time.** A panel that the player opens closes the contents from the hotel, and new contents close the panel. Both close when their furniture leaves the room.
- **What a request remembers.** `ContentsCommands` remembers the sender and the box of a request, because the answer of the hotel does not repeat them. It builds the contents when the answer arrives.
- **Closing.** The interface closes contents with a session command, so the session is the only writer.
- **No flight for an opened gift.** The hotel removes a gift with the same packet as furniture that the player picks up. The controls keep the id of the gift that the player opened until that packet arrives, so the gift does not fly to the inventory.

# The session catches Wired boxes for the editor

Accepted on 1 January 2027.

A player can copy the settings of one Wired box into other boxes. While this mode is on, a box that the player uses takes the settings and does not open. `Wired` in `world` held a function of the interface for this, so `world` called the interface.

`WiredCommands` now holds that function. It reads the packets that open a box, and either gives the box to the editor or opens it in `world`. The editor asks for boxes only while the mode is on.

# The interface remembers that the player understood the warning

Accepted on 1 January 2027.

The warning about player-made windows shows once per visit to the hotel. `WiredScreens` in `world` now only knows whether the room has such windows. `OpenScreens` in `interface` knows whether the player understood the warning, and keeps that when the player changes rooms.

# The interface holds the page of a ranking

Accepted on 1 January 2027.

Every player turns the pages of a Wired ranking alone, so the page number is not a fact of the hotel. `Rankings` in `world` keeps the rankings, the variable that the client follows and its rows. `ranking-boards` holds the page and counts the pages from the rows.

- A new revision, another variable or another page length starts at the first page, as before.
- When a ranking gets shorter, the last page shows. When it grows again, the page that the player chose comes back.
- Choosing the same variable again keeps the rows. Before, it dropped them, and the hotel never sent them again.

# A song preview plays outside the world

Accepted on 1 January 2027.

Only the player hears a preview of a song, and the hotel does not know about it. `SongPreviewer` in `apps/hotel` holds the preview, next to the conductor that plays it. The panels start and end it, and it ends when the player leaves the room. `Music` in `world` keeps the songs, the discs and the song of the room.

# Server forms are checked when they arrive

Accepted on 1 January 2027.

A hotel can send forms for its own Wired boxes. The client read and checked the whole text again for each box that the player opened, and the lists had no limit. `PluginMessages` now reads the forms once, when the message arrives, and keeps only the forms that pass the check.

- **Limits.** At most 1000 forms, 24 fields in a form, 32 options in a field, 100 characters in a label and 1000 in a text. The limits of a form are the limits of PlusEMU.
- **A form that does not pass** is left out, and its box opens as an unknown box. The other forms still work.
- **A text that is not JSON** counts as an unreadable packet, like every other one. The forms from before it stay.
