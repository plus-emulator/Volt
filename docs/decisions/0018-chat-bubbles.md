# Chat bubble styles are a packed stylesheet

Accepted on 29 December 2026.

`pnpm pack:bubbles <chat bundle> <output folder>` reads the official chat bundle and writes one stylesheet, the images and the list of styles a player may choose. Put them in `packed/bubbles` in the asset folder.

## The browser stretches the images

A bubble carries its style number in `data-bubble`. The packed stylesheet stretches the image with `border-image`, so a bubble needs no canvas and no code of its own. A hotel can add or change a style without a new build of the client.

The stylesheet holds 92 styles in 2.4 KB after Brotli. The browser downloads an image only when a bubble with that style appears. The packer drops everything from the images that is not visible, such as editing history and colour profiles, which shrinks them from about 650 KB to 58 KB.

The plain style, number 0, stays part of the client. Chat works without the packed files.

## The hotel decides who may use a style

The picker shows the choosable styles that are also on the list the hotel sends. The hotel keeps the choice and does not send it back at login, so the picker marks a style only after the player chose one in this visit.
