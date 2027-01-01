# Ignoring a speaker from the past chat

Accepted on 31 December 2026.

A click on a line of the past chat shows a red cross beside its bubble, as in the official client. The cross shows only for another player who is not ignored yet. A click on any other line takes it away.

A line in a notice bubble gets no cross. Only the bubble art of the hotel says which bubbles are notices, so `pack:bubbles` writes the rule that hides the cross. A hotel that has not packed its bubbles again shows the cross on those lines too.

The widest bubbles end 4 pixels before the scrollbar, so their cross falls under it. The official client draws the cross over its scrollbar there, and does not accept a press on it.
