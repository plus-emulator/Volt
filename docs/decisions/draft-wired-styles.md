# The Wired box editor has nine looks

Accepted on 31 December 2026.

The official client has eight Wired styles and a usual one. A style changes colours and art. Sizes and places stay the same. The usual style is Midnight. From 1 December to 6 January it also has a moving winter header.

PlusEMU keeps the style as free text, so the hotel stores what the client sends. We send the official names, `illumina` for Light and `midnight illumina` for Midnight, so both clients share one choice. A name that no style has counts as the usual style.

The packer writes one file of art for each style. Each file sets the same names inside `[data-wired-style="<name>"]`, so the editor needs no rule for each picture. A player downloads only the style that they use. Styles without a picture of their own share the picture of the dark or the light styles, as the official client does.

The header with the pattern runs behind the title bar.

The winter header moves with CSS animations. The official client redraws it 16 times each second. We use the same pictures, places and rhythm, and no script runs. The official client dims fireworks behind a long box name. We do not, because the name is always drawn in front.

A new style closes the open box, as in the official client.
