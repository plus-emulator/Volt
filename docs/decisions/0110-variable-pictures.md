# Pictures of variables are painted from the official layers

Accepted on 31 December 2026.

The official client builds each picture of a variable from small layers: a background, a white fill, a darkening, a lighting and, for metal colours, a shine. It tints the fill and blends the layers. CSS gradients cannot give the same pixels.

The client paints each picture on its own small canvas in the same order. It repaints only when the value, the range or the settings of that picture change, and while a bar moves to its new value. The stripes of a striped bar move with a CSS animation, so they need no script.

`pnpm pack:pictures` packs every layer. A hotel must run it again. Until then, a picture whose layers are missing shows the browser's own meter.

## Known differences

- The colour of a picture changes at once. The official client fades it in 0.3 seconds.
- The points of a level change at once. The official client counts them up while the bar moves.
