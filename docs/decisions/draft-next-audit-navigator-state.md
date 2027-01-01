# The interface holds the search of the navigator and its open windows

Accepted on 1 January 2027.

`world` held what the navigator shows: the search, the room whose settings are open, whether the player creates a room, and the two notices about a full list. It also held which video screen has an open window. Session, app and interface all wrote this state. It now lives in the interface, as [0074](0074-open-staff-windows.md) did for the staff windows.

- **Browsing.** `createRoomBrowsing` in `navigator-controls.ts` holds the search and the room whose settings are open. It stands next to the request for a panel, because links start a search too, also while the navigator is closed.
- **Windows with a name.** The room creation, the notice about too many favourite rooms and the video window are named panels. Links, the navigator and the furniture open them with the same request as every other panel, and a change of room closes them in one place.
- **What `world` keeps.** It keeps the answers of the hotel: the room limit, and the videos of the screen that the client asked about last. A new question clears the earlier answer, so a window never shows an old one.

Four things changed for the player.

- When the hotel refuses a room only after the player pressed "Create room", the notice takes the place of the window. Before, the window stayed open behind the notice, but no room could be made with it.
- The notice about the room limit closes when the player enters a room, as the room creation does.
- "Create Room" in the navigator brings an open room creation to the front. It no longer asks the hotel again.
- On a phone the video window lies in front of the card of the chosen furniture, as the other windows do. Before, the card covered a part of the list.

# The video window counts its opening layout in pixels

Accepted on 1 January 2027.

The official window opens with a list of 278 px beside the video. It shares the width 66 to 34 only after the player resized it. A style query finds the opening width, 718 px, which is the width in `VIEWER_RULES` without the two margins.

The size of a window is in pixels, so this width and the list are in pixels too. In `rem` they matched only at a browser font size of 16 px, and every other player got the resized layout from the start. Change the number together with `VIEWER_RULES`.
