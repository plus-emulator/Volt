# The navigator builds only the room rows in view

Accepted on 1 January 2027.

A category can hold more than a hundred rooms. The navigator puts its titles, rows and pictures in one list and builds only the lines in view.

- **Place.** A list that grows at its end, such as the past chat, follows its last line. The navigator does not: when a category opens or closes, the first line in view stays where it is.
- **Room card.** The card stands beside the row it was opened from. When that row scrolls away, the card is hidden until the row is back. The browser does this for the focused row, which stays built. Without the focus, for example while the pointer moves the card to another row, the element of the row is gone. A style rule then hides the card, because the browser would put it in a corner. On a phone the card has its own place and stays.
