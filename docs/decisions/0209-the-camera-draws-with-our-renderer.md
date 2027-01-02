# The camera draws with our own renderer

Accepted on 2 January 2027.

PlusEMU's CameraRenderer draws photos with a page from a client build. That page used to come from Volt. Volt 2 now has its own in `apps/camera`, so a photo shows the same pixels as the room behind the viewfinder.

- PlusEMU sends the room to the page as the packets that a player gets when he enters. The page reads them with the code of the client and draws them with the same scene and the same renderer. What the client learns to draw, the camera can draw on the same day, such as a group badge on a forum terminal. Furniture and avatars have no limit of their own. A room may take 16 MB, which is about seven times a room with 10,000 pieces of furniture and 300 avatars.
- The page draws only the sprites inside the photo, on a canvas of the size of the photo.
- Every photo shows the same moment, 9.5 seconds after the room opened. The packets are applied at the moment 0, not at the clock of the page, so the same room gives the same photo on a new page and on an old one. A shot and its print are drawn at different times, and the player pays for the picture he saw. Moving furniture can therefore stand in another frame than on the player's screen, and a walking avatar stands on the tile he walks to. At that moment a pulsing Wired highlight is at its brightest and nobody sips from a drink, which an avatar does every ten seconds.
- A packet that the page cannot read fails the photo. A player never pays for a room with parts missing.
- Lamps brighten in steps. The page takes these steps before it draws, so lamps have their full light.
- Art that the hotel does not have shows the stand-in of the client and does not fail the photo.
- The page knows the lamp plugin by its id. Other plugins do not draw in photos yet.
- The page does not draw the avatar pictures that CameraRenderer can offer to a website. A hotel that uses those keeps Volt's page for now.
