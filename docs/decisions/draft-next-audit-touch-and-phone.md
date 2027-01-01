# On a phone the hotel news starts under the purse column

Accepted on 1 January 2027.

On a screen narrower than 40rem the news of the hotel view starts a little below everything that hangs under the purse: the seasonal balances, the quest card and the offer bar. It starts at 12.75rem when that column is short, because the logo of the reception is 12.5rem high. A browser without CSS anchors uses a fixed start of 14.75rem.

## Why

The start was a fixed number, and the purse column covered the news as soon as a player had a quest and a minimized offer.

## Order in the page

An element can follow the place of another one only when that one comes earlier in the page and both are placed in the same box. So the hotel view comes after the purse and the toolbar in the page, and its `main` is not a placed box itself. The reception and the news lie below the other parts by their `z-index`.

The Tab key therefore reaches the purse and the toolbar before the news.
