# Art lives for two rooms

Accepted on 28 December 2026.

A frame holds its pixel sheet, so the sheet leaves memory together with the last sprite that uses it. No table maps sheet names to sheets, and `webgl` no longer depends on `assets`.

`RecentArt` keeps the art of the current room and the room before it. Players often walk back through the same door, and older rooms would only grow the heap. The browser cache still holds the files, so a return to an older room costs decoding and no download.

The graphics atlas starts again with one page when a room closes.
