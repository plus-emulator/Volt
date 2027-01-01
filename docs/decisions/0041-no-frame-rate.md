# The client has no frame rate to set

Accepted on 29 December 2026.

Volt draws the room on every tick of a ticker, so its chat commands `:fps <n>` and `:togglefps` cap or lift the number of frames per second. Volt 2 draws a frame only when something visible changed: an avatar walks, furniture animates, the camera moves. A still room draws nothing, so capping the frame rate would save nothing, and lifting the cap would not make the room smoother.

The two commands therefore change nothing. They answer with a short notice instead of being said aloud, so a player who types them out of habit does not post them to the room.

`:volt` and `:client` open a card that says what the client is, with its version, its build and its licence (decisions 0003 and 0202). `:clientplugins` lists the plugin folders and themes the hotel configured, for players with the permission `moderation.tool`; for others it is said aloud, as in Volt.
