# Windows mark furniture, players and floor as the official client does

Accepted on 1 January 2027.

An open window can mark things in the room. The official client changes the colours of the pictures themselves. We do the same, with the same numbers.

The open Wired box turns pale blue and a little transparent. Picked furniture keeps a quarter of its colours and gets a white rim inside its edge. A box with two lists adds yellow to the first and blue to the second. Holders of a variable, also players, turn blue with a light rim. Furniture chosen in the list of the room turns bright. What the pointer is over in the right-click list turns green, and a player also a little transparent.

These pictures are made once and remembered. They load with the other Wired looks, so a room in which nobody opens such a window does not pay for them. The sprite shader knew three highlight colours before. It no longer does.

Plugins get the same looks. `picking.highlight` took furniture and one of the colours `green`, `blue` and `purple`. It now takes holders, which are furniture or avatars, and the name of a look. Another name or an unknown kind of holder throws an error that the client reports for the plugin, because an unnoticed wrong name would show no mark.

A chosen area recolours the floor itself: brighter for a Wired selector, darker for the area hider. Furniture is drawn at a fifth of its strength while the window is open, and only avatars can be clicked. An area that a plugin lets the player drag marks the floor and leaves the furniture as it is. A drag with Shift starts an area without the button, as in the official client.

The player and carried items are one picture in our client. What floats beside the head, which is a typing sign, a sleeping sign, a heart or a habbicon, is a picture of its own. It keeps its colours, because the official client marks only the picture of the body. It has the depth and the owner of the player, so nothing comes between the two and a click on it still reaches the player.
