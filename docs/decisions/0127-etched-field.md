# One etched field for every window

Accepted on 31 December 2026.

The official client draws many text fields with border style 105. The skin has a fill and an edge that lie over each other. `useEtchedField` gives this look to every field inside the element that takes its class, and it loads the art of 0.4 KB with the first such window.

The packer lays the edge over the fill, so the field is one picture. A field needs no element of its own for the edge, and a window with other controls next to the field needs no wrapper.

The two parts stretch at different heights in the official skin. In one picture the shade of the two side lines differs from the official one by at most 3 of 255 levels, in the first pixels below the corners of a high field.
