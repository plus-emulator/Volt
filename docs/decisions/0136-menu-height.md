# A menu keeps its height over a moving avatar

Accepted on 1 January 2027.

Menus and name tags stand over the full picture of an avatar, with the space that the official client has there. Over a pet they stand over its drawn body.

A menu stands centred over its avatar and stops at the four edges of the screen, as the official window does. Near the top it therefore covers the head. On a phone it steps to the side instead, because there it would cover the whole avatar, and it keeps clear of the cards.

The body of a pet moves. The official client keeps the greatest height of its last 25 updates and then lowers the menu by at most 3 pixels for each update. That needs updates while nothing in the room changes. Our idle room runs no script, so a menu keeps its height until the body is more than 4 pixels higher or lower.

Cards of plugins and the marks of a quick poll stay close to the head.
