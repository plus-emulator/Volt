# Small helpers of the app load together

Accepted on 1 January 2027.

This adds to [0055](0055-window-parts-chunk.md), which did the same for the parts of windows.

The app loaded 22 helpers of less than 600 bytes as scripts of their own. The headers of such a request are about as large as the script, and one action often needed two or three of them.

- `painting.ts` holds the painters of companions, garments, furniture and tinted icons. They all need `paint-layers.ts`.
- `furniture-facts.ts` holds the readers of the hotel's furniture files: titles, classes, colours, offers, garments and treatments.
- `play-sounds.ts` holds the sound player and the music together, because the first gesture needs both.
- `find-link-target.ts` also follows a link.

The app now has 20 scripts of its own that load on demand, where it had 34. Five of them are smaller than 600 bytes, and each of these serves one action.

A module that only names other modules is allowed here, because the name is where the group is decided. A new small helper joins the group whose files or parts it needs.
