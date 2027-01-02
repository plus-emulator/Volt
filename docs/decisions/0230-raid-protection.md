# The raid protection window

Accepted on 1 January 2027.

## The window belongs to the room the player is in

The hotel tells a visitor at the entry whether they may manage the raid protection of this room. That answer is a part of the room policies, so it ends with the visit. It shows the button in the room summary. The link `navigator/raidprotection/<room id>` opens the window only for the current room and only with that permission. It does nothing for another room, because the hotel refuses it too.

## Every answer of the hotel is shown

The official client has a text for each way a save can fail, but shows none of them. Our window shows the text in a card and stays open with the settings that the hotel holds. A saved change closes the window and adds a notice. When no answer comes in time, the window says that the settings could not be saved.

## Only a switch from off to on asks a question

The protection can remove players at once, so the hotel wants a confirmation for it. The window asks when the hotel holds "off" and the draft says "on". All other changes are saved without a question.
