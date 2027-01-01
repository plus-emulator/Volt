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

`pnpm pack:panel-art <folder with bundles> <output folder>` writes one stylesheet for each kind of panel, such as `wired.css` and `forums.css`. Each holds art that only one kind of panel shows, such as the trophy plaques and the sticky note in the dialogs of furniture. A large picture that only one page or tab shows gets a stylesheet of its own, such as `calendar.css`, and that page loads it. Each kind is one file in `tools/asset-packer/source/panel-art/` and one line in its `index.ts`, so agents who add art do not edit the same list. The panel that shows the art calls `loadPanelArt` with the stylesheet's name when it is first drawn; the app turns the name into an address, so the interface never knows where the hotel keeps its files. An older official build lacks some pictures, such as most Wired styles. The packer then leaves out the stylesheets that need them, names each one with the missing picture or bundle, and packs the rest. It also removes the file that an earlier run wrote for them, so the client then does draw its plain look. It fails when it can pack none, and when a bundle is damaged, because a damaged file can be replaced. It cuts all art before it writes, so a step that fails leaves the packed stylesheets as they were. The client does not guess from the state of the hotel whether a panel is open: such guesses loaded art for closed panels, such as the Progress art in every first room because the purse asks for earnings.

## Cards use the pixel font of the official client

`pack:skin` also builds the Volter fonts of the bundle, a hard face for dark text and a soft face for light text. [The font record](0092-volter-font.md) says how. The browser loads a face when the first text in it appears. The skin sets the font only for a mouse, because its 9 pixel letters are too small for a finger. Without the skin a card uses the font of the interface.
