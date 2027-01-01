# Small helpers of the app load together

Accepted on 1 January 2027.

This adds to [0055](0055-window-parts-chunk.md), which did the same for the parts of windows.

The app loaded 21 helpers of less than 600 bytes as scripts of their own. The headers of such a request are about as large as the script, and one action often needed two or three of them.

- `painting.ts` holds the painters of companions, furniture and tinted icons. They all need `paint-layers.ts`.
- `furniture-facts.ts` holds the readers of the hotel's furniture files: titles, classes, colours, offers, garments and treatments.
- `play-sounds.ts` holds the sound player and the music together, because the first gesture needs both.
- `find-link-target.ts` also follows a link.

The app now has 20 scripts of its own that load on demand, where it had 33. Five of them are smaller than 600 bytes, and each of these serves one action.

A module that only names other modules is allowed here, because the name is where the group is decided. A new small helper joins the group whose files or parts it needs.

# A text file that did not arrive reads as empty

Accepted on 1 January 2027.

The first room asks for three text files before the client itself has loaded. When one of them fails that early, the client asks for it once more at the moment it needs the text.

A file that is still missing gives an empty text and a report, never an error. A window then shows the keys of its words and keeps working, where an error would close the whole window. `keepLoaded` counts the failures, so the next opening of the window asks for the file again.

The furniture names and the wardrobe are read once. Without them every piece of furniture or every avatar is a plain shape, so the player gets one message that says so.
