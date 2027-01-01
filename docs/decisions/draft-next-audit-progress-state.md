# The interface remembers which messages the player closed

Accepted on 1 January 2027.

Some windows open because the hotel sent something: a finished quest, a reached level, a started quiz or a poll. `world` used to forget the message when the player closed its window, so the interface wrote into `world`.

- **`world` keeps the last message.** Only a packet or a new visit replaces or removes it.
- **The interface keeps what the player closed.** A window calls `dismiss` with its message, and the part that opens the window reads the message through `hideDismissed`. Both are in `dismissals.ts`.
- **Messages are told apart by identity.** Each packet makes a new object. So the same quest, level or poll opens its window again when the hotel sends it again.
- **One set for the page.** The hotel interface goes away during a SnowStorm match and comes back after it. A signal inside a window would forget what was closed, and the window would open again. The set is weak: it forgets a message as soon as `world` does.

Answering the offer of a poll used to close an open poll too, because `world` forgot both at once. Now it closes only the offer.

# An arena that cannot open is the concern of the arena

Accepted on 1 January 2027.

When the scripts or the art of an arena do not load, the hotel does not know it. So the arena itself shows the alert, and `world` holds only the refusals that the hotel sends. The alert goes away with the match it is about. Before, it stayed over the result.

The line "Friend request sent!" over a contestant is also our own. The result tells the arena chat about it, and the match feed in `world` carries only what the hotel said.
