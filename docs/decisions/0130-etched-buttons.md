# Three looks of the etched button

Accepted on 31 December 2026.

The official client draws its etched buttons in three styles with the same face. Style 101 has a grey glow under the pointer, style 100 has a white glow, and style 102 has no glow but a lighter face. `LookButton` has one look for each: `etched`, `etched-bright` and `etched-flat`. They share one rule and one stylesheet of art. The white glow is the grey one made brighter, so it needs no picture of its own.

The glow is a `border-image-outset`. An element that reaches 12 px over the button would count as content of the window. In the bully report it made a scrollbar appear under the pointer, and the button moved 8 px.

A disabled button does not glow.

## One picture for the box and its edge

The light box of border style 105 is drawn by `etched-field` in every window, also where the box is not a field: the picture and price boxes of the sell window, the search boxes of the groups, the advice and message boxes of a conversation, and the text of a floor plan. The packer lays the edge over the fill, as [decision 0127](0127-etched-field.md) describes, so a high box differs from the official one by at most 4 of 255 levels in its side lines.

The invitation keeps a picture of its own, because its fill is green and its edge is not.

The message field had a black line while the player typed. The official skin has one state only, so the line is gone.
