# The renderer draws lamp light itself

Accepted on 29 December 2026.

The old Lamp glow plugin drew a second picture of the room and read private fields of Volt's renderer. In this client the lamp light belongs to the core, and the plugin only says which furniture types are lamps and how strong they shine.

## One pass

While a lamp shines, the room draws with a second program that works out the light of each pixel as it draws the sprite. There is no light map, no extra texture and no extra draw call. The program compiles when the first lamp in a room lights up. Without a shining lamp the room draws with the plain program.

Each sprite tells the program the shape of the thing it shows: a floor, a wall, a box, a body or a lamp. The shapes are measured only while a lamp shines, and again only after the sprite changed.

The shape adds 32 bytes to every sprite in the instance buffer, also when no lamp shines. A second buffer for the shapes would save about 5 KB per upload in a full room and would need its own bookkeeping.

## Limits

At most 8 lamps shine at once, and the 32 nearest pieces of furniture and avatars cast shadows. The old plugin had the same limits.

## Settings

Plugins can add a switch to the new Settings panel. The panel has a button only when a plugin added a switch.
