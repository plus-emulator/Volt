# A scrollbar is drawn from the parts of the official skin

Accepted on 30 December 2026.

This adds to [0023](0023-hotel-skin.md).

- **Thumb.** The official skin builds the thumb from three parts: a cap of 5 px at each end and a block of 16 px with four grip lines. It repeats the block from the first cap to the last, so a long thumb has grip lines over its whole length. One stretched picture made four thick blocks of those lines.
- **Length.** The official script sets the thumb's length from the share of the content that is in view and has no least length. Ours keeps 10 px, the two caps, so that they never overlap.
- **States.** In the official sheet the hovered and the pressed look of a part lie 40 px and 20 px after the plain look. Each part is packed as one strip with its three looks. A state moves the strip and needs no picture or rule of its own, which keeps the styles of the first room inside their budget.
- **Horizontal.** A horizontal scrollbar takes the horizontal parts of the same skin, with its looks below each other.
- **Short lists.** A list shows a scrollbar only when its content is longer than its window. The official client draws an empty one beside some short lists, such as the doorbell. The owner does not want it, because it promises more rows than there are.
- **Firefox.** It has no scrollbar parts to draw on. It gets the two main colours of the official thumb and track, and keeps its own width, because `scrollbar-width` cannot be 17 px.
