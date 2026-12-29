# The connection starts early and may not go silent

Accepted on 29 December 2026.

## A silent connection counts as lost after a minute

A connection can die without closing, for example when a phone changes network or a proxy forgets the player. The browser then reports nothing, and the player sees a room in which nobody moves.

PlusEMU sends a ping every 30 seconds, but a hotel may change that number. So silence alone is no proof. After 45 seconds without any packet the client sends `requestEcho`, which PlusEMU answers at once. If nothing arrives for another 15 seconds, the client closes the socket and says that the connection was lost. Every packet counts as a sign of life, so the client needs no handling of the echo itself.

The time is read from the clock instead of from the timer, because browsers slow the timers of a hidden tab down and stop them while a computer sleeps.

The client does not connect again by itself, because PlusEMU spends the login ticket.

## The client signs in before it has loaded

`connection.ts` sends the ticket as soon as the socket opens and keeps the answers until the rest of the client has loaded. The generator writes the two packets it needs to `sign-in-packets.ts`. The module with all packets would make this script 116 KB. It was less than 2 KB before and is less than 4 KB now.

`followSocket` hands over the kept answers in a microtask, after the room and the interface have started to listen.

Both clients ran in turns, with the processor slowed down four times. At a 150 ms round trip and 1.6 Mbit/s the chat bar came 341 ms sooner, in 13 of 13 rounds. At 40 ms and 10 Mbit/s the difference was smaller than the noise.

The ticket is now spent even when the client then fails to load. `connection.ts` therefore does nothing in a browser that `index.html` refuses.

## Rejected

A second stylesheet for the skin art that the first room does not show. With 21 KB less skin, more than such a split could save, the chat bar came 64 ms sooner at 1.6 Mbit/s and 28 ms sooner at 10 Mbit/s. One visit differs from the next by hundreds of milliseconds.
