# The navigator builds only the room rows in view

Accepted on 1 January 2027.

A category can hold more than a hundred rooms. The navigator puts its titles, rows and pictures in one list and builds only the lines in view.

- **Place.** A list that grows at its end, such as the past chat, follows its last line. The navigator does not: when a category opens or closes, the first line in view stays where it is.
- **Room card.** The card stands beside the row it was opened from. When that row scrolls away, its element is gone and the browser would put the card in a corner. The card is hidden until the row is back. On a phone the card has its own place and stays.

# The room link is text, not a link

Accepted on 1 January 2027.

The official window "Share your room" draws the address with a line below it, but a press on it opens nothing. The player can select it, and opening the window copies it. We do the same. A real link would load the hotel again in the middle of the visit.

# The window texts repeat some texts of the first room

Accepted on 1 January 2027.

This adds to [0073](0073-window-text-keys.md).

Windows read `window-texts.txt` and the first room reads `first-room-texts.txt`, each through its own hook. A key in both lists is packed in both files. Without it in the window file, a window would show the key. Inside one file the packer writes each key once, also when several lists name it.
