# Forums and habbicons work around a quiet hotel

Accepted on 29 December 2026.

## The hotel does not say why it refuses a forum message

PlusEMU ignores a message that is too short, too soon or not allowed. The client checks the length and the pause of 30 seconds itself. After 10 seconds of silence it says that the hotel did not accept the message, and it keeps the text.

## Unread messages have one mark for each forum

The hotel stores only the last message that a player read in a forum. Reading the newest message therefore marks older threads as read too. The client moves the mark when a page of messages arrives.

The hotel does not announce new forum messages. The client counts unread forums at login and after the player read something. It does not ask again while nothing happens, so a new message shows after the next login or visit to the forum.

## The list and the heading of a forum

The hotel sends no name for a last author whose account is gone. The official client then shows its details line with a gap in place of the name. We show no details line for that forum.

The heading of a forum shows the name and the description of its group, as the official client does. The number of messages is in the list of forums only.

## A long thread is a list with measured rows

Messages differ in height, so `VirtualGrid` cannot show them. `VirtualList` starts with a likely height, measures each row that it shows and loads messages by page.

## Habbicons are one packed file

`pnpm pack:habbicons <habbicon folder> <hotel texts> <output folder>` writes `habbicons.volt` and `habbicon-titles.txt`. Put them in `packed` in the asset folder. The packer draws the white outline, so the client needs no filter for it. The client downloads the file when it shows the first habbicon.
