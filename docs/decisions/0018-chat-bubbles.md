# Chat bubble styles are a packed stylesheet

Accepted on 29 December 2026.

`pnpm pack:bubbles <chat bundle> <output folder>` reads the official chat bundle and writes one stylesheet, the images and the list of styles a player may choose. Put them in `packed/bubbles` in the asset folder.

## The browser stretches the images

A bubble carries its style number in `data-bubble`. The packed stylesheet stretches the image with `border-image`, so a bubble needs no canvas and no code of its own. A hotel can add or change a style without a new build of the client.

The stylesheet holds 93 styles in 4.1 KB after Brotli. The browser downloads an image only when a bubble with that style appears. The packer drops everything from the images that is not visible, such as editing history and colour profiles, which shrinks them from about 650 KB to 58 KB.

The client has a plain shape of its own, so chat works without the packed files.

## The shirt colours the plain bubble

In style 0 the part behind the face takes the colour of the speaker's shirt. The stylesheet multiplies the shirt colour with a grey image. The packer traces the outline of that image and writes it as a `clip-path`, because browsers do not agree on a mask that stretches like a border image. No bubble needs a canvas.

## The picker shows the official previews

Each style has a small preview image. The previews add 44 KB, which the browser downloads only when the player opens the picker.

## The hotel decides who may use a style

The picker shows the choosable styles that are also on the list the hotel sends. The hotel keeps the choice and does not send it back at login, so the picker marks a style only after the player chose one in this visit.

## Words carry marks

A line that starts with a colour name between two `@` signs gets that colour. A notice style also reads tags such as `[b]` and `[red]`, keeps its line breaks and puts the parts between `[a]` tags in columns, as in the official client. Wired writes such notices. The packed stylesheet holds the colours, because a bubble with white words has a brighter set.

## The audience mark is a tinted picture

A line that only some players see has a small ball at its corner, in one of nine colours. The packed stylesheet multiplies the official grey ball with the colour and adds the official shine. Without the packed files the client draws a plain dot.
