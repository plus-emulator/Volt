# The plugin API loads with the first plugin

Accepted on 1 January 2027.

`apps/hotel/vite.config.ts` keeps `plugin-api` out of the chunk `index`. The client itself uses nothing of it, and a hotel without plugins paid 0.5 KB for it. The plugin host imports it too, so it is there before a plugin asks for it.

Solid stays in `index`. The client and the plugins must share one copy.
