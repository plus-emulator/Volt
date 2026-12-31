# The purse and the chat bar read the hotel's words

Accepted on 31 December 2026.

This adds to [0043](0043-first-room-budget.md) and [0067](0067-window-texts.md).

The first room showed sentences of our own in the purse and in the chat bar, although the official client has a key for each of them. A hotel that translates its texts then showed English words beside its own.

These words now come from `first-room-texts.txt`: the tooltips of the three balances, the club button and the logout button, the word on the club button of a player without a club, the time that a member has left, the hint in the chat field, and the message during a flood pause. That is 14 more keys, so the limit goes from 64 to 78. The file of our test hotel grows from 2.6 KB to 3.1 KB before compression.

The time that a member has left needs six keys, one for each unit from seconds to years, because the official button changes the unit with the time.

The 18 texts of the mystery box tracker left this file, because the tracker loads on its own and only players with a key see it. Six texts came in: the names of the four seasonal currencies, the word on an empty one, and the name of the chats button. The limit is now 66.
