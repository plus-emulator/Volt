# The room keeps the place of its canvas

Accepted on 1 January 2027.

The pointer used to read its place inside the canvas from the browser, and the browser then worked out the layout of the page for every move. `CanvasPlace` now keeps the size of the container and the corner of the canvas on the page. It measures them when the container changes size and when a pointer enters the canvas. A canvas in a window can move with its window, and the pointer always enters it again after that.
