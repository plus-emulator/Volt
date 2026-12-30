# A window follows the rules of its official layout

Accepted on 30 December 2026.

An official layout says how large a window is, where its content starts, whether it resizes and which part drags it. `Panel` takes these facts in one prop, `rules`. A window without the prop keeps the size of its content and drags by its title bar.

- **Content start.** There is no single title bar height. In style 3 the drawn title bar ends at 33 px, and the content of a layout starts at its own `margin_top`, or at 36 px when it sets none. So the start belongs to the window and not to the frame. A window that does not name its `margins` still starts at 33 px. Its rules gain them when its body is measured against its layout, because the 3 px move every part of that body.
- **Height.** The official client never shrinks a window to the screen. A window with a known size keeps it, also when it is taller than the screen. The official client corrects the lower edge last, so a window that must stay inside then hangs over the top edge. Ours keeps the top edge, as [0076](0076-older-windows.md) says.
- **Resizing.** Styles 0 and 3 resize by the lower right corner, styles 100 and 101 by a strip along the lower edge. Each pointer step adds to the last allowed size, so the window grows again at once when the pointer turns back at a limit.
- **Active window.** No official frame skin has a picture for the active state. The active window is only the one on top, so a focused window shows no ring. The controls inside it keep theirs.

These sizes apply to screens of at least 960 by 480 px with a mouse. Smaller and touch screens keep a window inside the space between the bars, because a player there cannot reach a part that hangs over the edge.
