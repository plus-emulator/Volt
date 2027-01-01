# The session catches Wired boxes for the editor

Accepted on 1 January 2027.

A player can copy the settings of one Wired box into other boxes. While this mode is on, a box that the player uses takes the settings and does not open. `Wired` in `world` held a function of the interface for this, so `world` called the interface.

`WiredCommands` now holds that function. It reads the packets that open a box, and either gives the box to the editor or opens it in `world`. The editor asks for boxes only while the mode is on.
