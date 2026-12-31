# The loading screen loads its photo and lines only when the wait is long

Accepted on 29 December 2026.

Volt shows a photo in a frame and a changing line of text while the hotel loads. Volt 2 shows both in the same place. Both belong to the hotel:

- `pnpm pack:panel-art` cuts the art from the bundle `habbo-air.hab`. `loading-screen.css` holds the frame, 61 KB. `loading-photo-1.css` to `loading-photo-8.css` hold one photo each, 33 to 68 KB. The larger photos of the bundle are not packed.
- `pnpm pack:assets` writes `waiting-lines.txt` from the text `client.starting.revolving`, where `/` separates the lines. A hotel without that text shows the bar without a line.

The client asks for these files after one second of connecting. When signing in fails sooner, it asks only for the photo. Loaded at once on a line of 4 Mbit/s, the art arrived after the room was already open, and made the last file of the room arrive about 250 ms later. A quick start therefore shows only the bar.

The client picks one photo per start. A start that waits and then fails keeps its photo.

One part of Volt's screen is left out. Its percentage starts at 60 and does not say how much is left.

Between two rooms the view stays empty, as in the official client. After one second the box of `room_loading_bar` appears with the hotel's text `room.loading`, because an empty view makes a slow room look broken. The official script has this box too, but its list of files to wait for is always empty, so it never shows it.
