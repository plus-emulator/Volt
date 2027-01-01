# Safety shows only what the hotel really does

Accepted on 29 December 2026.

PlusEMU accepts several safety requests and answers them with nothing. The client says so beforehand and does not offer them.

- The sanctions of a player always arrive empty, so the client does not show them.
- Staff never receive lines from a conversation between friends. A report about a friend asks the player to quote them.
- Staff can mute, kick or ban only a player who is online. The form explains that and stays closed.
- A player who enters a muted room is told that it is not muted. The client marks a room as muted once it hears the news.
- A banned player is disconnected without a reason. The form calls the text a reason for the hotel staff.

A list of blocked players holds only numbers. The client asks for a profile to learn each name, when the row is visible, and does not open that profile.

A report counts as free when nobody handles it. The state that the hotel sends is worked out for the wrong member of staff.

The staff desk is one panel with a stack of pages, because staff walk from a report to a player, to a room and back. It is a chunk of its own, so other players do not download it.

The floor editor draws the map and the preview of the official client from its own pictures of tiles. One canvas holds each, because 4096 elements are slow, and a stroke paints only the tiles it changed and their neighbours.

It differs from the official client in these points:

- PlusEMU lets every owner save a plan, so Save does not ask for Builders Club time.
- PlusEMU drops a save without a word when a player without club sends another thickness than normal. The editor shows and sends normal thickness for such a player, so the rest of the plan is saved.
- PlusEMU accepts heights up to 32, so raising stops there and not at 29.
- PlusEMU refuses to move tiles under furniture, so they keep their height. The map shows them dull.
- Empty rows and columns at the far edges are not sent.
- The minus key lowers the brush. The official script raises it with both keys, which is a fault.
- The map has a cursor for the keyboard and describes its tile for screen readers.
