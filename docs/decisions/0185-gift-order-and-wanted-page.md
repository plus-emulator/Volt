# The interface holds the gift order and the wanted page of the shop

Accepted on 1 January 2027.

No packet says which gift a player is ordering, which recipient the player chose to answer, or which page of the shop a link asked for. So `world` does not hold them.

The gift order and the recipient live in `GiftControls`. The shop window starts the order, the gift window ends it, and the window of a received gift sets the recipient. The gift window stays open when the shop closes. The recipient stays until a gift is bought, so a cancelled gift can be ordered again.

The wanted page is the section of the opening of the shop, as for the other windows. It counts for that one opening. When the player closes the shop before its pages have loaded, the next opening shows the last page again and not the wanted one.
