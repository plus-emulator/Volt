# Pictures of variables are painted from the official layers

Accepted on 31 December 2026.

The official client builds each picture of a variable from small layers: a background, a white fill, a darkening, a lighting and, for metal colours, a shine. It tints the fill and blends the layers. CSS gradients cannot give the same pixels.

The client paints each picture on its own small canvas in the same order. It repaints only when the value, the range or the settings of that picture change, and while a bar moves to its new value. The stripes of a striped bar move with a CSS animation, so they need no script.

While a picture moves, it draws on the same canvases in every frame. It tints and shades a layer again only when the colour of the picture changes. It gives the canvases back when the value has arrived. A picture that nobody sees does not move and draws nothing.

`pnpm pack:pictures` packs every layer. A hotel must run it again. Until then, a picture whose layers are missing shows the browser's own meter.

## Motion

A picture moves as in the official client. We compared our motion with the official classes over 600,000 random frames.

- A bar speeds up and slows down to its new length. A bar from red to green passes each colour in 0.3 seconds. Other colours belong to the settings and change at once.
- Hearts appear or fade one after the other.
- A level picture passes every level, at most 20 in one second, and counts the points. Between the first and the last level it shows dots for the highest number.
- New settings, the first value and a value that arrives while the picture is hidden show at once.
- A picture appears in 0.15 seconds and fades in 0.35 seconds, also when its value is removed. The pictures above it slide to their new place.

A jump over many levels takes long: 10,000 levels take about eight minutes. An earlier version started 10 levels before the end to save work. We follow the official client now, because only the pictures that move are painted. In the test room 25 level pictures that moved together took about 8 milliseconds of script for each frame.

## Known differences

- When points fall inside one level, the official client can keep the dots or an old highest number after the picture has stopped. Ours shows the real number.
- Pictures slide in 0.17 seconds over any distance. The official client needs a little longer for a longer way.
