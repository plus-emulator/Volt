# The loading screen loads its photo and lines only when the wait is long

Accepted on 29 December 2026.

Volt shows a photo in a frame and a changing line of text while the hotel loads. Volt 2 shows both in the same place. Both belong to the hotel:

- `pnpm pack:panel-art` cuts the art from the bundle `habbo-air.hab`. `loading-screen.css` holds the frame, 61 KB. `loading-photo-1.css` to `loading-photo-8.css` hold one photo each, 33 to 68 KB. The larger photos of the bundle are not packed.
- `pnpm pack:assets` writes `waiting-lines.txt` from the text `client.starting.revolving`, where `/` separates the lines. A hotel without that text shows the bar without a line.

The client asks for these files after one second of connecting. When signing in fails sooner, it asks only for the photo. Loaded at once on a line of 4 Mbit/s, the art arrived after the room was already open, and made the last file of the room arrive about 250 ms later. A quick start therefore shows only the bar.

The client picks one photo per start. A start that waits and then fails keeps its photo.

One part of Volt's screen is left out. Its percentage starts at 60 and does not say how much is left.

Between two rooms the view is empty from the press until the next room is ready, as in the official client. Its script ends the running visit before it asks for the next room, and that removes the room, its chat and its windows at once. PlusEMU also takes the player out of the old room before it looks at the next one. The old room must not stay visible, because nothing in it answers any more.

No text says that a room is loading. The official script has a box for it, `room_loading_bar`, but its list of files to wait for is always empty, so it never shows it.
