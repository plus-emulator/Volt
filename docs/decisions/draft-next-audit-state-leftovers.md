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

## The interface knows at which locked room the player stopped

A press on a room with a bell or a password opens a window before anything goes to the hotel. So the hotel does not know about it, and neither does `world`. `createRoomBrowsing` in `navigator-controls.ts` holds that room next to the search. It forgets the room in two cases:

- The client starts to enter another room than the one it is on its way to, also when a link or the hotel started it.
- The client is on its way to the locked room itself. So the window is gone when the player gets in, also when the player asked for the same room twice.

The window of one room stays open when the hotel opens the door of another. The player may ring at one room, or wait for an open room to load, and press a locked room in that time. That window is the player's newest choice, and the earlier entry says nothing about it.

`enterRoom` says whether the player enters or stopped at the door. The row of the room needs that to open the window under the pointer.

The refusal of an entry comes in a packet, so it stays in `world`. When the player closes its card, the interface gives the session the command `forgetRefusal`.

## The session takes the answer to a question of the hotel

The hotel asks before it picks up a Wired variable box and before it hides the room for a visitor's furniture. The question is in `world`, because it came in a packet. The app shows it and gives the answer to the session with `answerPickUp` or `answerHiding`. The session removes the question from `world` and sends the packet when the player agreed.

The answer about a variable box names the box of its question, and the session ignores it when another question is open. It is also sent at once, with the first room's script. The hotel can ask this question before the panel script is loaded. An answer that waited for that script left the card on the screen, and could pick up the box of a later question.
