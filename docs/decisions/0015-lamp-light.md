# The renderer draws lamp light itself

Accepted on 29 December 2026.

The old Lamp glow plugin drew a second picture of the room and read private fields of Volt's renderer. In this client the lamp light belongs to the core, and the plugin only says which furniture types are lamps and how strong they shine.

## One pass

While a lamp shines, the room draws with a second program that works out the light of each pixel as it draws the sprite. There is no light map, no extra texture and no extra draw call. The program compiles when the first lamp in a room lights up. Without a shining lamp the room draws with the plain program.

Each sprite tells the program the shape of the thing it shows: a floor, a wall, a box, a body or a lamp. The shapes are measured only while a lamp shines, and again only after the sprite changed.

The shape adds 32 bytes to every sprite in the draw list, also when no lamp shines. A second buffer for the shapes would save about 5 KB per upload in a full room and would need its own bookkeeping.

## Lamps never darken the room

A lamp only adds light. The old plugin made the whole room darker while a lamp shone, so that the glow stood out. A player who wants a dark room uses a mood light. In a dark room the same lamp shows more, because there is more light to add. The server plugin still sends its `roomDim` setting, and the client ignores it.

## Loaded with the first lamps

Only a plugin turns the lamp light on, so the first room does not load the code that measures the shapes and chooses the shadows. It loads when a plugin first shows lamps, and not for a room without any type of lamp. When the download fails, the next time a plugin shows lamps tries again. The shader stays in the first load.

## Limits

At most 8 lamps shine at once, and the 32 nearest pieces of furniture and avatars cast shadows. The old plugin had the same limits.

The lamps with the lowest furniture numbers shine first. When the order in which art loaded decided it, two players, or a shot and its print, could see other lamps shine.

## Settings

Plugins can add a switch to the new Settings panel. The panel has a button only when a plugin added a switch.
