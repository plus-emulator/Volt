# What players make is marked and bounded

Accepted on 29 December 2026.

Players write the texts of Wired screens and Wired trades, and staff choose the pictures of billboards. A security review showed how each could harm the other people in a room.

## Player-made texts say so

Every Wired screen has the title "Player-made window", and the player's own title stands inside. A title such as "Hotel security" would otherwise look like the hotel. The text of a payment is quoted as the words of a player, because only the reward list is what the emulator really gives.

## The room safety warning stays until it is understood

The warning comes back whenever player-made windows are shown again, also in the next room or after the owner reloads the room. Volt pauses it for a minute after the room is left, and an owner could use that pause to show windows without it. Escape cannot close it while its button counts down, because closing it counts as "I understand".

## A keyboard screen leaves some keys alone

It takes no key while a question is open, and leaves Enter and Space to a button that has the visible focus. Otherwise a player without a mouse could not close it.

It does not offer the letter T, because Habbo keeps T for the chat. PlusEMU refuses to save a keyboard with T.

## Billboards share a number of pixels

The graphics atlas holds 16 million pixels. When the pictures of a room need more, every redraw fills it again and the room stands still. A limit per picture is not enough, because six ordinary pictures do the same. The billboards of a room therefore share half the atlas.

The size of a file is known before it is decoded, so a huge file costs only its download.

Billboard pictures live for one room and not for two like other art. Otherwise the pictures of the room before would need a part of the same pixels.

A billboard that leaves the room gives its pixels back, so a picture refused before fits once the next billboard asks again. A refused picture is not kept, because a kept refusal would leave its billboard blank until the player changes rooms.
