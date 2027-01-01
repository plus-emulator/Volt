# The window texts repeat some texts of the first room

Accepted on 1 January 2027.

This adds to [0073](0073-window-text-keys.md).

Windows read `window-texts.txt` and the first room reads `first-room-texts.txt`, each through its own hook. A key in both lists is packed in both files. Without it in the window file, a window would show the key. Inside one file the packer writes each key once, also when several lists name it.
