# The interface holds what is left of its window state

Accepted on 1 January 2027.

Earlier records moved the state of most windows out of `world`. This record covers what was left.

## Each window follows only its own opening

One signal holds which windows are open. Every window read its opening from it, so each window ran again when any other window opened or closed. A window that had been opened on a page then went back to that page: the room settings, the achievements, the inventory, the talents, the Wired menu and the shop.

`create-openings.ts` gives each window a memo of its own opening. It changes only when this window opens, closes or is asked for again. A window needs no guard of its own.

## A request opens a window once

The app keeps the last request for a window, because links ask for windows from outside the interface. The interface is built again after a SnowStorm match, and it then repeated that request: a shop that a link had opened came back, also when the player had closed it. The interface now marks each request as used, with the same `dismissals.ts` as the messages that the player closed.

## The extended room event belongs to the interface

No packet says which room event the player wants to extend. The button on the event card sets it, the page of the shop reads it, and it is forgotten when that page closes or the event is bought. So it lives in `createEventExtension` in `room-event-controls.ts` and not in `world`.
