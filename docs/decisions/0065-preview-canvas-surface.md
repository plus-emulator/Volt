# A room canvas inside a window has its own drawing surface

Headless Chromium 159 does not draw the part of the room canvas that an opaque box covers. It leaves out the wrong part: the same box, mirrored from top to bottom of the page. The room then shows a hole below the window. A bare page with one opaque WebGL canvas and one opaque box does the same, so the fault is not in our drawing. The opaque box in our windows is the canvas of a preview.

`filter: opacity(1)` changes no colour, but the browser then draws the preview on its own surface first, and it no longer counts as an opaque box. On the bare page this removes the hole. The rule applies only to canvases inside windows, which are the sections that take the focus. The room and the SnowStorm stage fill the page and do not have it.

A window with a plain opaque background and square corners would make the same hole. Our frames are pictures, so they do not.
