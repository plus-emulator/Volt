# A panel names its official frame

Accepted on 30 December 2026.

The official client picks a window frame with a style number and a colour. `habbo_element_description_xml` in its window-manager bundle links each number to a skin. `Panel` has one prop, `frame`, that names a style and colour together. A panel without the prop has style 3 in blue, which most official windows have.

| Frame                                     | Official style | Colour                                 |
| ----------------------------------------- | -------------- | -------------------------------------- |
| none                                      | 3              | 418db0                                 |
| `light`, `gray`, `teal`, `plum`, `orange` | 3              | 67a3bf, 555555, 2d4f64, 302b39, ff8d00 |
| `blue`, `music-blue`                      | 0              | 418db0, 418caf                         |
| `yellow`                                  | 2              | fac200                                 |
| `illumina`                                | 100            | none                                   |
| `modal`                                   | 101            | none                                   |

The names are words and not numbers, because a number without its colour does not say how a frame looks.

The packer tints each frame when a hotel packs its art. The browser cannot multiply only a part of a picture without extra layers. Each frame is a file of its own that loads with the first panel that uses it, so the first room downloads none of them.

The frame is drawn behind the panel, not on it, so its shadow follows the rounded corners. The official shadow is a blur that no CSS filter repeats exactly. Ours differs by at most 3 of 255 levels outside the frame of styles 0, 2 and 3.

On touch the close button keeps its official picture and gets an area of 44 px.
