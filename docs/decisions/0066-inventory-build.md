# The inventory follows the HTML5 client where it has more

Accepted on 30 December 2026.

The two official clients differ in the inventory. AIR 56 has no order menu, no place menu for pets and four choices in the first furniture menu. The HTML5 client has all of these. Players of Volt already use the order menu, so we follow the HTML5 client. The layouts of the trade, the box of a minimised trade and the name warning are the same in both.

PlusEMU does not say in which room a pet is, and removes a placed pet from the inventory. The choice "In room" is therefore always empty, as it would be in the official client on the same hotel.

By Room, Collectibles and Rentables are not built. PlusEMU has no packet for furniture by room, no list of the collectibles that a player owns, and sends furniture without a rental time.

A grid shows 200 things on a page, as the official client does. The official script counts one page too many when a list holds an exact multiple of 200, so its last page is empty. That is a fault of the script and not a look, so we leave the empty page out.
