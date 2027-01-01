# Notices, alerts and questions name the hotel's words

Accepted on 30 December 2026.

An announcement or question carries a wording: a sentence of our own, or the key of a hotel text with its values. The window that shows it looks the key up, so the code that announces something loads no texts. A value can be a wording too, because a hotel puts the reason of a failure inside a longer text.

A refusal travels as the number the hotel sent. The alert finds its key in `reason-text-keys.ts`. A number without a key shows our own sentence.

PlusEMU numbers the results of a Wired reward in its own way: 4 is a badge and 5 is furniture, where the official client reads 7 and 6. So the session translates them. Reason 2 of PlusEMU says that the player can have no reward now, whether the box gives one per player, one per day, hour or minute, or has no new reward left. Only the official sentence 5, "already collected all the rewards that you could collect", is true for all of these. For any other reason we keep our own sentence.

PlusEMU also numbers the refusals of a reward track in its own way, so the session translates them: too few points is 5, premium needed is 8, already claimed is 6 and premium already bought is 5. Every other refusal gets the official sentence that is true for all causes: 7 for a reward and 9 for premium. PlusEMU does not say whether credits or diamonds are missing, so the official sentences for these stay unused.

A group invitation uses the numbers of the official client, so its refusal reads `groups.result` or `groups.invite_friends.result` with the number.

The official client shows no notice when a contract is saved: the window closes. Ours does the same. A refused contract and the answer to a search for new friends are alerts. So is a Wired trade that ends for another reason than the player's own cancel; the player's own cancel only closes the window.

Our own sentences stay in these places:

- This hotel has no text for the official key: the three plant treatments.
- The official client has no such message: a friend who is in the same room, a request to join a group, a report sent too soon or withdrawn, earnings that were not paid, a Wired box without a reward, saved chest settings, an unknown refusal number and a part of the client that did not load.
- The question before a billboard opens a website and the question before a Wired variable is picked up.
- The labels for a screen reader: hide, show and put away.

A group join or edit that the hotel refuses for want of the club is no alert. It opens the HC required window, as in the official client. An accepted invitation that fails for the same reason shows the hotel's notice.

What the official client shows as an alert is an alert here as well: refusals of friends, groups, trades and nests, Wired rewards, a sent report, a new name and an expired quest.

## The first room

The room tools, the home button, the mystery box tracker, the endings of the connection and the first notice, which says that staff may read the chat, need the hotel's words before any window is open. The window texts are 10 KB compressed. So `pack:assets` writes these few texts to `first-room-texts.txt`, and the client asks for that one file when it starts. A component reads it with `useFirstRoomTexts`. The list `first-room-text-keys.ts` names its keys: it feeds the packer and `useFirstRoomTexts` accepts only these. The check for keys that nobody reads also searches `apps/hotel`, which reads the text of the first notice and asks the questions.

The room does not wait for the file. A caption is empty until the file arrives, because a key that turns into a word would flicker. After that a key without a word shows the key, as in a window. A hotel without the text of the first notice shows no notice. Another notice in the first room, such as a friend who comes online, loads the window texts when it is drawn.

## A link without a title

A message whose link has no title shows the address, as in the official client.

## A lost connection

The titles of the endings that the hotel names come from its texts. The three endings without a hotel (an expired ticket, no answer, no connection) keep our words, because the texts come over the network that is gone. The button OK is a literal for the same reason. The official second line gives the reason as a number. PlusEMU closes most connections without a number, so our line that says how to come back stays.

## Alerts that repeat

An alert is a modal card, so only one is open and the others wait. An alert that equals a waiting one is not added.

A room owner can connect a reward box to a timer, and the hotel then sends each visitor a result twice per second. A room owner may never lock visitors into dialogs, so the result of a Wired reward does not block the room: players walk, chat and leave while it is open. The official client also opens this alert without blocking the room. The difference is the number of windows. The official client opens one for each result. Ours replaces the open one, so a timer cannot fill the screen. A player who closes the card gets it again with the next result.

The alert that the jukebox playlist is full does not block the room either, as in the official client: its script opens this alert with `alert`, the form without a modal layer. Another refusal while it is open adds no second card.

All other alerts still block, also when one of these two is open beside them.

At most 30 announcements wait. When one more arrives, the oldest notice leaves, because it fades anyway. Without a notice, the alert after the open one leaves, so the card that the player reads stays. Texts that differ each time cannot fill the memory, and the newest message, for example from a moderator, always gets a place.
