# SnowStorm runs in its own package

Accepted on 29 December 2026.

## The match is worked out twice

The hotel and every client work out the same match. The hotel sends the events of each turn with a checksum of the state before it. The client compares the checksum and asks for the whole state when it differs.

`snowstorm` therefore holds only rules. It takes a state and the events of a turn and returns the state after each subturn. It knows no clock, no packets and no drawing, so a recorded match can be replayed in a script. All numbers are whole, and every division drops the remainder, as in PlusEMU.

The sine and direction of a throw come from short formulas. They give the same numbers as the tables of the official client.

More than seventeen thousand recorded turns in the three arenas gave no difference, with ray guns and restored states among them. One turn takes less than 0.1 ms.

## The arena is a room

The arena is a second `Room` with its own canvas, drawn by the `scene` and `webgl` that every room uses. Contestants are avatars with an `arenaPose`, and snowballs are furniture with three states. A second renderer would repeat sorting, shadows, effects and pointer hits.

The canvas shows the arena at half size and is see-through. The backdrop is one image behind it, so the graphics card never copies its 8 million pixels into a texture.

Half size costs four canvas pixels for each pixel of the page. Without a graphics card, a match reached 24 frames per second where an ordinary room reached 58, with 0.5 ms of script per frame in both. A match on a graphics card has not been measured.

Some arena furniture exists only in the small size of old rooms. `enlargeSmallArt` doubles it, and half size then shows every pixel once.

## Playback waits, the match does not

A turn arrives as one packet with three subturns. The match moves on at once, so the next checksum compares the right state. The arena shows the subturns 50 ms apart and moves everything evenly between them. When more than six subturns wait, it skips ahead to the last turn, so a slow moment never leaves a lasting delay.

## The player leaves the room

PlusEMU keeps a player in the room during a match. The client leaves the room itself, because two running rooms would cost twice, and enters it again afterwards.

## The art is a lazy stylesheet

`pnpm pack:snowstorm` writes `snowstorm.css` with the art of the panels, and the snowball as furniture. The stylesheet is about 200 KB, so the client adds it when the game centre or an arena opens. The first room loads only the toolbar icon.
