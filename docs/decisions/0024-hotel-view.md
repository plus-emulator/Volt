# The reception is four pictures with fixed names

Accepted on 29 December 2026.

The hotel view loads `sky.png`, `left.png`, `right.png` and `logo.png` from the folder `reception` in the hotel's image folder. A hotel replaces a file to change its reception, so `hotel-settings.json` needs no new address and the repository holds no Habbo art. A picture that is missing leaves out its part of the view.

## The bar stands on a solid band

The toolbar is see-through. The official layout `landing_view_default_dynamic_layout` ends its pictures 38 px above the bottom edge and lays a band of `#333333`, 50 px high, over the lowest 12 px of them. The band is as high as the bar, so the bar has one even colour in the hotel view. Without the whole band, the art shows through the top of the bar only.

## The client waits for the home room

The hotel tells the player's home room right after it accepts the login. The client shows its interface only when it knows that room. Before this, a player with a home room loaded the hotel view for a moment on the way to the room.

## The navigator no longer opens by itself

It opened outside rooms because the hotel view was empty. It would now cover the news, and on a phone also the reason why a room refused the player.

## News is shown on a dark card

The official client writes white text straight on the art, and lets a hotel set the text colour to match. A card keeps the text readable on any picture without a setting.

## Only news that the emulator sends

PlusEMU sends promotions from `server_landing` and the bonus rare from `server_settings`. It also answers with a goal for players online, but that goal is always 1000, can never be reached and gives no reward, so the client leaves it out. It has nothing for the other widgets of the official client.
