# A window takes only numbers that its official source holds

Accepted on 30 December 2026.

This adds to [0061](0061-window-rules.md).

- **Limits.** `resize` names the limits of a side only when that side may move. Most layouts fix the width. A layout that resizes but names no limit gives a window that can shrink to nothing, so that window keeps a fixed size.
- **Friends.** Its layout has no least height. The script keeps the list at 100 px or more and adds two headers of 18 px, 1 px, a footer of 30 px and the 30 px of the frame. That is 197 px, or 215 px with the header of the friend requests.
- **Margins and body.** `margins` holds what the layout says. When the first part of a layout starts 1 px further in, the body holds that pixel.
- **Height of the content.** A layout shows one example. When our window shows more, as room and group information do, its height is `auto` and only its width comes from the layout.
- **Moving.** A drag or resize step writes only the values that changed, straight to the frame. The two shift values do not pass on to the parts inside, so the browser does not style the whole window again.
