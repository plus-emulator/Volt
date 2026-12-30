# The hotel sets the colour of the hotel news

Accepted on 30 December 2026. It replaces "News is shown on a dark card" in decision 0024.

The official client writes the hotel news straight on the reception, without a card. A hotel sets the text colour, the colour of a one-pixel edge and the side of that edge with `landing.view.common.textcolor`, `etchingcolor` and `etchingposition`. Volt 2 reads the same three values from `hotelNews` in `hotel-settings.json`.

Without them the news is black with a white edge below, as in the official client, because the official reception is a light sky. A hotel with a dark reception sets light text.

Only the texts that the official layouts mark as colourable take these colours: the bonus rare title, the news heading, the news title and the news text. The other texts keep the colours of their layouts.
