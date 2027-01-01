# A room canvas inside a window has its own drawing surface

Accepted on 29 December 2026.

Chromium 159 can draw a page without the graphics card and still run WebGL. In that mode it leaves out the part of the room canvas that an opaque box covers, but it leaves out the wrong part: the same box, mirrored from top to bottom of the page. The room then shows a hole below the window. The opaque box in our windows is the canvas of a preview.

A bare page with one opaque WebGL canvas and one opaque box does the same, so the fault is not in our drawing. Headed Chromium shows the hole on the screen with `--disable-gpu-compositing` and does not show it without that flag. The browser of our screenshots always works in this mode. Firefox 162 and WebKit 27 do not show the hole.

`filter: opacity(1)` changes no colour, but the browser then draws the preview on its own surface first, and it no longer counts as an opaque box. On the bare page and in the inventory this removes the hole. The rule applies only to canvases inside windows, which are the sections that take the focus. The room and the SnowStorm stage fill the page and do not have it.

A window with a plain opaque background and square corners would make the same hole. Our frames are pictures, so they do not.
