# Panels lie between the purse and the toolbar on small screens

Accepted on 29 December 2026.

A screen is small when it is narrower than 960 pixels or lower than 480 pixels. There the purse becomes one row at the top, and `--panel-top` and `--panel-bottom` leave a panel the space between the purse and the toolbar.

## Panel limits the height

`Panel` is a column that never grows past that space. Its content shrinks and scrolls, so a panel names only the height it likes and no longer subtracts bars and tabs from the height of the screen. A list inside a panel keeps a lowest height. When the space is lower than that, as on a phone held sideways, the whole panel scrolls.

## A small panel cannot be dragged

Below 768 pixels a panel is centred and stays in place. Dragging could only push it out of sight.

## The camera is the exception

The viewfinder is as large as the photo, 320 pixels. On a screen lower than 720 pixels the camera may cover the purse and the toolbar.

## Fades instead of arrows

A row that scrolls sideways fades at the edge that hides something. The fade follows the scroll position in CSS alone. A browser without scroll-driven animations shows the row without a fade.

## The keyboard shrinks the page

The page asks the browser with `interactive-widget=resizes-content` to lay itself out above the on-screen keyboard. On a phone held sideways too little is left, so the purse and the toolbar hide below 256 pixels.
