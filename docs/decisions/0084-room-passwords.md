# A room with a password asks for it again on every change

Accepted on 30 December 2026.

The official client sends no password when the password fields are empty, and its hotel keeps the old one. PlusEMU writes the password of every save into the room, and it opens a room whose password is empty (`HabboHotel/Rooms/RoomSettingsService.cs`). A change of the name alone would open the room to everybody.

So the settings of a room with a password save nothing until the owner types the password twice. The first change shows the official message at the password field and turns to the Access tab.

Outside the room the window has no Access tab, as in the official client. For this message it shows the tab for as long as that tab is chosen.
