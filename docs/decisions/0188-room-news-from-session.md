# The session announces the news of the room

Accepted on 1 January 2027.

The interface watched the room, the Wired chests and the preferences, and added announcements about them. An announcement is news that `world` holds, so the session now adds it in the table of the packet: a refused placement, the answers of a chest and a trade that ended. A command adds the news when the player causes it, such as the start and the end of a play test.

The reminder that a play test is active now comes each time the player enters a room. Before, it also came back when the player left a SnowStorm match in the same room, because the room interface was built again.

The client has news of its own too: the art that is missing, a link that leads nowhere, a song that starts, a Wired box that was copied. These parts hand it to the session with the command `announcements.add`, and so do the plugins. So everything outside `session` adds news in one way. It is not a list of the interface, because all news waits in one line: one alert shows at a time, the same alert does not wait twice, and the oldest notice goes when the line is full.
