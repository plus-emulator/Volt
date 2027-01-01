# Forums and habbicons work around a quiet hotel

Accepted on 29 December 2026.

## The hotel does not say why it refuses a forum message

PlusEMU ignores a message that is too short, too soon or not allowed. The client checks the length and the pause of 30 seconds itself. After 10 seconds of silence it says that the hotel did not accept the message, and it keeps the text.

A quote can make a message longer than the 4,000 characters that PlusEMU accepts. The official client does not check this, and the hotel then drops the reply. Ours cuts the quote so that about 500 characters stay free for the reply, and adds no quote when less than 100 characters of it would fit.

## Unread messages have one mark for each forum

The hotel stores only the last message that a player read in a forum. Reading the newest message therefore marks older threads as read too. The official client counts what the player read in each thread while a forum is open, and moves the mark when the player leaves the forum. Our client does the same.

The hotel does not announce new forum messages. The client counts unread forums at login and after the player read something. It does not ask again while nothing happens, so a new message shows after the next login or visit to the forum.

## The windows follow the official layouts

The list of forums, the threads of a forum and the messages of a thread share one window. Each shows one page of 20 rows with four page buttons, so no list needs virtual rows. A new message and the forum rules open in a second window to the right of the first one. On a phone each window fills the width of the screen.

A thread opens at the first message that the player did not read.

A forum without messages reaches the client with an empty name for its last author. The official client writes its usual line with a gap for the name, and ours does the same. The gap is no link, because it leads to nobody.

## The hotel says why a player may not read a forum

The hotel sends a reason with each right that a player lacks. When a player may not read a forum, the client closes it and shows that reason. For the other rights the reason stands under the button that is off.

## Habbicons are one packed file

`pnpm pack:habbicons <habbicon folder> <hotel texts> <output folder>` writes `habbicons.volt` and `habbicon-titles.txt`. Put them in `packed` in the asset folder. The packer draws the white outline, so the client needs no filter for it. It also keeps each still picture without the outline, because every official window shows the habbicons plain. Only the room and the button of the chat bar use the outline. The client downloads the file, and the code that reads it, when it shows the first habbicon.

A habbicon that the player did not see yet has a "1" in the chat bar's list. Choosing it there removes its mark. Closing the list without a choice, or closing the collection window, removes all marks. Favourites come first in the results of a search. All of this follows the official client, except that the official collection window removes the marks when it opens.
