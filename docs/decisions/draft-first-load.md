# A silent connection counts as lost after a minute

Accepted on 29 December 2026.

A connection can die without closing, for example when a phone changes network or a proxy forgets the player. The browser then reports nothing, and the player sees a room in which nobody moves.

PlusEMU sends a ping every 30 seconds, but a hotel may change that number. So silence alone is no proof. After 45 seconds without any packet the client sends `requestEcho`, which PlusEMU answers at once. If nothing arrives for another 15 seconds, the client closes the socket and says that the connection was lost. Every packet counts as a sign of life, so the client needs no handling of the echo itself.

The time is read from the clock instead of from the timer, because browsers slow the timers of a hidden tab down and stop them while a computer sleeps.

The client does not connect again by itself, because PlusEMU spends the login ticket.
