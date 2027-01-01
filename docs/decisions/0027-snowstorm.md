# SnowStorm runs in its own package

Accepted on 29 December 2026.

## The match is worked out twice

The hotel and every client work out the same match. The hotel sends the events of each turn with a checksum of the state before it. The client compares the checksum and asks for the whole state when it differs.

`snowstorm` therefore holds only rules. It takes a state and the events of a turn and returns the state after each subturn. It knows no clock, no packets and no drawing, so a recorded match can be replayed in a script. All numbers are whole, and every division drops the remainder, as in PlusEMU.

The steps of a throw come from the two tables of the official client, one number for each degree. A sine is not exact in every browser, and at 30 and 150 degrees its last digit decides between 127 and 128. The same value at 60 and 210 degrees is 128, so one table for a quarter turn cannot replace them. The direction of a throw comes from a short formula, which never comes close to a rounding edge and gives the same numbers as the official table.

More than seventeen thousand recorded turns in the three arenas gave no difference, with ray guns and restored states among them. One turn takes less than 0.1 ms.

## The arena is a room

The arena is a second `Room` with its own canvas, drawn by the `scene` and `webgl` that every room uses. Contestants are avatars with an `arenaPose`, and snowballs are furniture with three states. A second renderer would repeat sorting, shadows, effects and pointer hits.

The canvas is see-through. The arena scenery is one image behind it, so the graphics card never copies its 8 million pixels into a texture.

The arena is drawn at half size, with four pixels of art for each pixel of the page. The canvas itself never has more pixels than the screen. When the screen shows fewer pixels than the art has, `ShrunkenPicture` draws the arena at full size out of sight and copies it to the canvas with smoothing. A graphics card used to do the same smoothing while it scaled a canvas four times as large.

On a screen with one pixel for each page pixel and without a graphics card, a full match rose from 18 to 44 frames per second. The browser had read the large canvas back for every frame. The two builds took turns for 12 rounds on a busy machine, and the old build measured twice gave 18 and 20. A screen with two pixels for each page pixel gains nothing, and a match on a graphics card has not been measured.

What remains is mostly the number of sprites, about 350, because a software renderer handles every sprite as a separate draw.

Some arena furniture exists only in the small size of old rooms. `enlargeSmallArt` doubles it, and half size then shows every pixel once.

## Playback waits, the match does not

A turn arrives as one packet with three subturns. The match moves on at once, so the next checksum compares the right state. The arena shows the subturns 50 ms apart and moves everything evenly between them. When more than six subturns wait, it skips ahead to the last turn, so a slow moment never leaves a lasting delay.

## The player leaves the room

PlusEMU keeps a player in the room during a match. The client leaves the room itself, because two running rooms would cost twice, and enters it again afterwards.

## The art is several lazy stylesheets

`pnpm pack:snowstorm` writes the art of the panels, and the snowball as furniture. `snowstorm.css` holds the art of the start page. `snowstorm-arena.css` holds what only the arena shows, `snowstorm-scenery.css` the background of the loading and result screens, `arena-preview-8.css` to `arena-preview-12.css` one arena picture each, and each lesson has a stylesheet, such as `snowstorm-walking.css`. Each loads with its page. The first room loads only the toolbar icon.

## What the hotel does not send

The official client also has parts for data that PlusEMU never sends, so we leave them out.

- **Own place under the ranking.** The official ranking of all players keeps the last row of the packet at the bottom as your own row, and marks only that row. PlusEMU sends every contestant at their own place. We list eight places around yours and mark your row where it stands.
- **Other match types.** The official client can join a match for single players, a match together against the arena, and a match against the hotel. PlusEMU starts only team matches.

The official client has a setting that shows a contestant's name under the pointer, but the function behind it is empty. The arena therefore shows no names.
