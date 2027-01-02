# The hotel draws the photos and the client only aims

Accepted on 29 December 2026.

PlusEMU accepts no pictures from a client. It accepts a viewpoint, asks its CameraRenderer service to draw the room, and answers with the address of a PNG. The client therefore sends numbers and no picture.

- The viewfinder shows only the room, as in the official client. A window that lies behind the camera does not appear in it. The client copies the framed piece of the room's canvas into the viewfinder after each time it draws the room. Nothing is drawn a second time, and an open camera over a resting room does no work. The viewfinder was a hole in the panel before, and then every window behind it stood in the picture.
- The viewpoint counts from the corner of the first tile. Volt counts from the middle of the room, but both name the same pixels. The hotel accepts views of 320 to 2048 pixels, so a larger or smaller canvas moves the view and keeps the frame.
- Effects show in the browser before the hotel applies them. The player pays only for the finished print from the hotel, which is what the poster shows.
- The camera has five places, as the official client does. PlusEMU also keeps five photos for a player and refuses a sixth. A photo that replaces another one therefore first removes the old one, and the old one stays lost when the hotel refuses the new one.
- The official window links a published photo to a page of the player's profile on the hotel's website. PlusEMU has no such page. It answers with the address of the picture itself, which is the address of the finished print. The link therefore opens the picture in a new tab.
- The official texts have no words for a refused photo, for too many effects and for a room without photos. Those three messages are our own.
- The official client has a text for a player who reached the limit of previews for a day. We do not show it. PlusEMU sends the same empty answer for every print it refuses, so the client cannot know that the limit was the reason. Our own message names both.
- The hotel does not answer a photo request in some cases, so the client stops waiting after 30 seconds.
- A bought poster flies to the inventory button, as in the official client.
- The hotel refuses a poster with an ordinary alert. The camera treats any alert as a refusal while it waits for a poster.
- A hotel can deny a player the camera. The camera button and the picture in the room window then go away, and the `camera` link does nothing. The navigator then shows every list as rows, hides the button between rows and pictures, and its room card shows the empty room picture. Only the public rooms keep their pictures. The official client reads a second permission, `NAVIGATOR_ROOM_THUMBNAIL_CAMERA`, for the room window and the navigator. PlusEMU gives both permissions the same value, so the client reads only `CAMERA`.
- `pnpm pack:photo-effects` reads the effects from the same settings file as CameraRenderer. Both must agree, because the hotel refuses a name it does not know.

A video plays in the official window, which opens in the centre. The HTML5 client has this window but cannot play a video, so the behaviour follows the script of the AIR client. That script offers the list of videos and the step buttons only to some players. As in Nitro, these are the owner of the video screen and staff. Other players get a window that is 250 pixels narrower, with only the video. Nothing loads from YouTube before the hotel starts a video, and the player comes from the address without cookies.

PlusEMU reads the direction of a step to another video and drops it, so the buttons for the previous and the next video both show a random one. PlusEMU starts a video only for the player who asked and always sends 0 as the start. Players in one room therefore do not see the same moment. The client uses the start and end when a hotel sends them.

PlusEMU names no chosen video when it lists them, so the list marks the video that runs. Pressing the marked row stops the video. The step buttons work only while a row is marked, as in the official script.
