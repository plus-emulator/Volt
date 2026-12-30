# A new notice opens above the open windows

Accepted on 30 December 2026.

The official client puts notices on the same desktop as its windows. The desktop raises whatever was opened or pressed last. So a new notice covers an open window, and a window that the player presses covers the notice.

An earlier change kept notices under every window, as Volt does. A player with a large window open then missed the notice. Notices and windows now take their layer from one counter, `panel/layers.ts`.

The column keeps at most 65 percent of the places it has, and never fewer than four. When one more notice arrives, an earlier notice with the same content leaves first, otherwise the oldest one. Notices that find no place wait. These rules are the official ones.
