# The marketplace offer window is as high as its content

Accepted on 31 December 2026.

The official window is always 485 pixels high. It has two rows to offer furniture to one friend. PlusEMU has no such offer: `MakeOfferEvent` reads a price, a kind and the furniture, and nothing about a friend. We leave the two rows out.

The official window also hides the average, lowest and suggested price when the marketplace has no sales of the furniture. Without all these rows a third of the window would be empty, so our window takes the height of the rows it shows. The width, the order and the distances of the rows follow the official layout.
