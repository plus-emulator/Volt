# A song preview plays outside the world

Accepted on 1 January 2027.

Only the player hears a preview of a song, and the hotel does not know about it. `SongPreviewer` in `apps/hotel` holds the preview, next to the conductor that plays it. The panels start and end it, and it ends when the player leaves the room. `Music` in `world` keeps the songs, the discs and the song of the room.
