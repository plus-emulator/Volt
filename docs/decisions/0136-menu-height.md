# A menu keeps its height over a moving avatar

Draft of 1 January 2027.

Menus and name tags stand over the full picture of an avatar, with the space that the official client has there. Over a pet they stand over its drawn body.

The body of a pet moves. The official client keeps the greatest height of its last 25 updates and then lowers the menu by at most 3 pixels for each update. That needs updates while nothing in the room changes. Our idle room runs no script, so a menu keeps its height until the body is more than 4 pixels higher or lower.

Cards of plugins and the marks of a quick poll stay close to the head.
