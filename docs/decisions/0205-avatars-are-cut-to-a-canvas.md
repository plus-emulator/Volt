# Avatars are cut to the official canvas

Accepted on 1 January 2027.

About eighty pieces of official clothing have stray pixels far away from the garment. In a room they look like dots above or beside a player. The official client hides them, because it draws each avatar into a small canvas and loses what falls outside.

We cut each part of an avatar to the same canvas: 90 by 130 pixels for a player who stands or sits, 128 by 80 for a player who lies, and 192 by 120 for a player who fell in SnowStorm. Parts that fit keep their own picture. A part that is cut is remembered, so it is cut and uploaded once.

The sprites of an effect, such as a spotlight, are not part of that canvas and stay whole.
