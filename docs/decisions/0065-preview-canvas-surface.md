# A product and the ground under it are one picture

Accepted on 29 December 2026, changed on 2 January 2027.

The canvas of a product preview is see-through, so a theme can show the product on the glass of the window. In the Standard look the stage under it is black.

The stage has `filter: opacity(1)`. It changes no colour, but the browser then joins the black and the canvas into one picture before it does anything else with them. Two faults need this.

- A window cuts round corners out of some previews. When the black and the canvas are cut one after the other, the black shines through the edge of the corner.
- Chromium 159 can draw a page without the graphics card and still run WebGL. In that mode it leaves out the part of the room canvas that an opaque box covers, but it leaves out the wrong part: the same box, mirrored from top to bottom of the page. The room then shows a hole below the window. A joined picture does not count as an opaque box. Headed Chromium shows the hole with `--disable-gpu-compositing`, and the browser of our screenshots always works in this mode. Firefox 162 and WebKit 27 do not show it.

A window with a plain opaque background and square corners, or an opaque canvas in a window, would make the same hole. Our frames are pictures and our other canvases in windows are see-through, so they do not.
