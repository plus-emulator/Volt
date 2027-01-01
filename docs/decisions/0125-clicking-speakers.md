# Clicking a speaker

Accepted on 31 December 2026.

A click on any part of a bubble over the room is a click on the avatar of its speaker, as in the official client. It takes the path of a line of the past chat, which [0123](0123-selecting-from-past-chat.md) describes, so it selects only when the speaker still stands in the room.

- **Behind a bubble.** The room gets no click, no movement and no wheel under a bubble. That is official too. Between two bubbles the room stays clickable. In the official script a rectangle around all bubbles seems to hold the mouse back as well. That would stop a player from walking there, and we only read it and never saw it, so we did not copy it.
- **Anonymous bubbles.** A bubble style without a name, such as the ones Wired uses, selects nobody. The packed stylesheet hides the name of these styles, so a bubble looks at its own name when it is clicked. No second list of styles is needed.
- **Keyboard.** A bubble is no button, because it moves and disappears. The lines of the past chat are buttons and do the same.
- **Second click.** A second click on the same player closes the menu and keeps the card. A third click opens the menu again. This holds for the avatar, the bubble and the line. The menus of pets and bots stay open, as in the official client.
