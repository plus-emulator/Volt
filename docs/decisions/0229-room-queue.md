# The room queue and the spectator view

Accepted on 1 January 2027.

## The hotel decides where the player stands

A full room can put a player in the room queue. The visit in `world` gets two phases for that: `queueing` and `spectating`. Every packet about the queue moves the visit, and the client never changes it by itself. So a press on "Change to spectator view" only sends a request. The player sees the room when the hotel starts to show it, and returns to the queue when the hotel ends that.

The place on the wire counts the players before this one. `read-room-queue.ts` adds one, so `world` and the window hold the number that the player reads.

## The window shows the button that the official layout hides

The official window has a button to the spectator view, but its layout never shows it, so a player cannot reach the view. Our window shows it below the official parts, and shows "Back to visitor queue" in its place when the player watches or waits to watch. The line about the club stands below that for players who are not in the club queue. Without the button and the line the window has its official size and position.

## A spectator only looks

The server ignores what a spectator does, because the spectator is not in the room. The client follows that: a press on an avatar, furniture or a tile does nothing, and there is no chat field, toolbar button for the room or menu. The spectator still moves and zooms the view and reads the chat bubbles.

The red frame around the view is official art. It covers the room and not the toolbar, and it takes no presses.
