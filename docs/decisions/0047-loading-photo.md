# The loading screen shows its photo at once when that costs no time

Accepted on 29 December 2026. Changed on 2 January 2027.

Volt shows a photo in a frame and a changing line of text while the hotel loads. Volt 2 shows both in the same place. Both belong to the hotel:

- `pnpm pack:panel-art` cuts the art from the bundle `habbo-air.hab`. `loading-screen.css` holds the frame, 61 KB. `loading-photo-1.css` to `loading-photo-8.css` hold one photo each, 33 to 68 KB. The larger photos of the bundle are not packed.
- `pnpm pack:assets` writes `waiting-lines.txt` from the text `client.starting.revolving`, where `/` separates the lines. A hotel without that text shows the bar without a line.

## When the photo loads

The photo is decoration, so it must not make the room later. The client therefore decides per start:

- Ten seconds after each start the client fetches the photo of the next start in the background, and remembers its number. That next start takes the photo from the browser's cache and shows it at once. When the browser has dropped the photo in the meantime, that start loads it again.
- A start without such a photo, such as a first visit, loads one at once with a low priority when the line is quick.
- On a slow line that start loads the photo after one second of connecting, and only when it is still connecting. The line is slow when a file above 50 KB, in practice the client's own script, took more than 200 ms to arrive.

When signing in fails, the client loads the photo for the screen that says so.

The waiting lines load after one second of connecting, because nobody can read them in less.

The frame, the photo and the tape are one background, which the browser draws only when all three are there. So the player never sees half a picture.

The client picks one photo per start. A start that waits and then fails keeps its photo.

## Left out

One part of Volt's screen is left out. Its percentage starts at 60 and does not say how much is left.

Between two rooms the view is empty from the press until the next room is ready, as in the official client. Its script ends the running visit before it asks for the next room, and that removes the room, its chat and its windows at once. PlusEMU also takes the player out of the old room before it looks at the next one. The old room must not stay visible, because nothing in it answers any more.

No text says that a room is loading. The official script has a box for it, `room_loading_bar`, but its list of files to wait for is always empty, so it never shows it.
