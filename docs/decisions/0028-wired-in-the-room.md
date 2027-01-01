# Wired reaches the room through dressers and a director

Accepted on 29 December 2026.

Wired can hide, highlight, darken and film a room. Most rooms do none of this, so the room code knows only two small openings, and the code behind them loads with the first packet that needs it.

## Dressers change sprites, a director moves the view

A dresser receives the sprites of one holder and returns the sprites to draw. Transparency and highlights are therefore ordinary sprites in the ordinary draw calls. A highlight is a silhouette that is drawn once and remembered.

A director receives the point the view looks at and returns the point, zoom and sway for this frame. Without a director the view works as before.

`apps/hotel/source/room-view/wired-view.ts` is the only lazy entry to both. A second entry made the bundler split shared scene code and raised the first download by 10 KB.

## Darkness has its own version of the sprite shader

A second pass over the room would cost a frame buffer. The sprite shader instead dims each pixel by its distance to the lit spot. This version of the shader is compiled when a room first goes dark. One shader for all rooms, with a test for darkness in it, made ordinary rooms cost a fifth more graphics time.

## Pictures, cards and rankings are elements

Pictures of variables, labels, speech cards and rankings hold text, buttons and hotel art, so they are elements above the canvas that follow their holder. Furniture in front of a holder does not cover them, and pictures of neighbours can overlap.

`pnpm pack:pictures` packs the art of the pictures from the official client.

## Reward codes follow the server

PlusEMU numbers the results of a Wired reward differently from the official texts. The client follows the numbers that the server sends. When the server changes them, `REWARD_RESULTS` in `apply-announcements-packet.ts` must change too.
