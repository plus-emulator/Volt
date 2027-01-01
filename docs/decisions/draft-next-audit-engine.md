# The benchmark has a large room that changes

Accepted on 1 January 2027.

The first five trials could not see work that grows with the room. Their largest room has about 400 pieces of furniture, nothing in it changes after it is open, and nobody moves the pointer.

The sixth trial is a room with about 2,000 pieces and 50 walking avatars. Ten pieces change their state every second, the pointer sweeps over the room, and one piece has a highlight that pulses. The sweep calls the scene where the hotel's own pointer handler calls it, because the handler itself needs the whole client.

## Script time has a target

A frame time never falls below the time between two pictures of the display, so script that grows from 1 to 10 ms still passed. Now the script of a drawn frame may take a quarter of the frame: 4 ms on a desktop and 8 ms on a phone. The rest is for the interface, the browser and the graphics card.

## Memory made per drawn frame

The trials also report how much the JavaScript memory grows per drawn frame. Chrome renews its number only about every 50 ms and the collector runs in between, so the value is a little too low. It has no target. It shows whether an update makes objects for things that stayed the same.
