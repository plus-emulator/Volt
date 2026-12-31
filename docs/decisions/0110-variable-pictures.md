# Pictures of variables are painted from the official layers

Accepted on 31 December 2026.

The official client builds each picture of a variable from small layers: a background, a white fill, a darkening, a lighting and, for metal colours, a shine. It tints the fill and blends the layers. CSS gradients cannot give the same pixels.

The client paints each picture on its own small canvas in the same order. It repaints only when the value, the range or the settings of that picture change, and while a bar moves to its new value. The stripes of a striped bar move with a CSS animation, so they need no script.

While a picture moves, it draws on the same canvases in every frame. It tints and shades a layer again only when the colour of the picture changes. It gives the canvases back when the value has arrived.

`pnpm pack:pictures` packs every layer. A hotel must run it again. Until then, a picture whose layers are missing shows the browser's own meter.

## Known differences

- The colour of a picture changes at once. The official client fades it in 0.3 seconds.
- The points of a level change at once. The official client counts them up while the bar moves.
- A level that changes by more than 10 starts 10 levels before the new level. The official client passes every level, at most 20 in one second. A level can be as high as 10,000, so that would keep the room busy for eight minutes.
