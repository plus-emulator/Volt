# The interface remembers that the player understood the warning

Accepted on 1 January 2027.

The warning about player-made windows shows once per visit to the hotel. `WiredScreens` in `world` now only knows whether the room has such windows. `OpenScreens` in `interface` knows whether the player understood the warning, and keeps that when the player changes rooms.
