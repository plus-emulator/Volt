# The Habbo look is a packed stylesheet

Accepted on 29 December 2026.

`pnpm pack:skin <window manager bundle> <output folder>` cuts windows, tabs, buttons, fields, scrollbars and toolbar icons out of the official bundle and writes them into one file, `skin.css`. Put it in `packed` in the asset folder.

## Components name the art, the skin supplies it

The skin only sets custom properties. `--art-window` holds a complete `border-image`, and `--icon-catalogue` holds one image. A component names the property it wants and keeps its own layout, so a hotel can change the look without a new build of the client. No Habbo art enters the repository.

A property that is missing leaves the plain border, colours and text of the component in place. The client works without the skin.

The packer colours the art while it cuts, because the official client tints one grey image into many colours at run time.

## The images are inside the stylesheet

The images are small. The first room uses 15 of them, so one file of 16 KB saves 14 requests. In six alternating loads the skin made no measurable difference to the time until the chat field appears.

## Controls grow on touch screens

Controls are 24 pixels high for a mouse, as in the official client, and 44 pixels high for a finger.

## Panels bring their own art

`pnpm pack:panel-art <folder with bundles> <output folder>` writes `wired.css`, `forums.css`, `floor-editor.css`, `camera.css`, `furniture.css`, `signs.css` and `progress.css`. Each holds art that only one kind of panel shows, such as the trophy plaques and the sticky note in the dialogs of furniture. The client adds such a stylesheet when the first panel of its kind opens, so the first room does not load it.

## Cards use the pixel font of the official client

`pack:skin` also packs the two Volter fonts of the bundle as `volter.woff` and `volter-bold.woff`, 48 KB together. The browser loads them when the first card opens. The skin sets the font only for a mouse, because its 9 pixel letters are too small for a finger. Without the skin a card uses the font of the interface.
