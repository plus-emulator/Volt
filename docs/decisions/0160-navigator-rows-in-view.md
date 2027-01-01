# The navigator builds only the room rows in view

Accepted on 1 January 2027.

A category can hold more than a hundred rooms. The navigator puts its titles, rows and pictures in one list and builds only the lines in view.

- **Place.** A list that grows at its end, such as the past chat, follows its last line. The navigator does not: when a category opens or closes, the first line in view stays where it is.
- **Room card.** The card stands beside the row it was opened from. When that row scrolls away, its element is gone and the browser would put the card in a corner. The card is hidden until the row is back. On a phone the card has its own place and stays.
