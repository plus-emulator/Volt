# Notices, alerts and questions name the hotel's words

Accepted on 30 December 2026.

An announcement or question carries a wording: a sentence of our own, or the key of a hotel text with its values. The window that shows it looks the key up, so the code that announces something loads no texts. A value can be a wording too, because a hotel puts the reason of a failure inside a longer text.

A refusal travels as the number the hotel sent. The alert finds its key in `reason-text-keys.ts`. A number without a key shows our own sentence.

PlusEMU numbers the results of a Wired reward in its own way: 4 is a badge and 5 is furniture, where the official client reads 7 and 6. So the session translates them. Reason 2 of PlusEMU says that the player can have no reward now, whether the box gives one per player, one per day, hour or minute, or has no new reward left. Only the official sentence 5, "already collected all the rewards that you could collect", is true for all of these. For any other reason we keep our own sentence.

Our own sentences stay where the official client has no key and where this hotel has no text for the key (three plant treatments, the sandbox answers).

A group join or edit that the hotel refuses for want of the club is no alert. It opens the HC required window, as in the official client. An accepted invitation that fails for the same reason keeps our own notice.

What the official client shows as an alert is an alert here as well: refusals of friends, groups, trades and nests, Wired rewards, a sent report, a new name and an expired quest.

## The first room

The room tools, the home button, the mystery box tracker and the first notice, which says that staff may read the chat, need the hotel's words before any window is open. The window texts are 16 KB compressed. So `pack:assets` writes these few texts to `first-room-texts.txt`, and the client asks for that one file when it starts. A component reads it with `useFirstRoomTexts`. The list `first-room-text-keys.ts` names its keys: it feeds the packer and `useFirstRoomTexts` accepts only these. The check for keys that nobody reads also searches `apps/hotel`, which reads the text of the first notice and asks the questions.

The room does not wait for the file. A caption is empty until the file arrives, because a key that turns into a word would flicker. After that a key without a word shows the key, as in a window. A hotel without the text of the first notice shows no notice. Another notice in the first room, such as a friend who comes online, loads the window texts when it is drawn.

## A lost connection

The titles of the endings that the hotel names come from its texts. The three endings without a hotel (an expired ticket, no answer, no connection) keep our words, because the texts come over the network that is gone. The official second line gives the reason as a number. PlusEMU closes most connections without a number, so our line that says how to come back stays.
