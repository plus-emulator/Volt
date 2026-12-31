# The billboard card keeps three fields of PlusEMU

Accepted on 31 December 2026.

The billboard card shows the official fields: the raw key above a box for text, in the official order. The official card has `imageUrl`, `clickUrl`, `offsetX`, `offsetY` and `offsetZ`, and a room background has no `clickUrl`.

PlusEMU also stores `scale` and `alpha`, and a `clickUrl` for a room background. Our card can set these too, so they stay, in the official look. `scale` and `alpha` come last.

A box takes any text, as the official one does. The card checks the values when the player saves. A number outside its limits becomes the nearest limit. An empty number becomes the usual one. Text that is not a whole number leaves the stored value as it is, because PlusEMU refuses the whole save for one wrong number.

The card shows a stored `http:` address of a picture with `https:`, and Save stores what it shows, as the official client does.

The official client cuts an address at its second `=`. Ours keeps the whole address.

In a low browser window the card scrolls, so that every field stays within reach.
