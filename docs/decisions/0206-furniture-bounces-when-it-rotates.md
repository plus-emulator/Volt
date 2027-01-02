# Furniture bounces when it rotates

Accepted on 2 January 2027.

The official client does not swap a rotated piece of furniture at once. It lifts the furniture 2 pixels per frame for four frames in its old rotation, shows the new rotation, and lowers it again in four frames. Its shadow stays on the floor. We do the same.

Only a rotation on the same spot bounces. Furniture that moves, furniture that slides by Wired and furniture that a player carries show the new rotation at once, as in the official client.

The official client counts frames and runs at 60 frames per second. We count 60ths of a second, so the bounce takes 133 ms on every screen.
