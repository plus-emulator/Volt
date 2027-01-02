# The atlas gives spare pages back in the hotel view

Accepted on 2 January 2027.

This adds a rule to [0078](0078-avatars-and-atlas-in-a-room-change.md) for the size of the atlas after a room change.

The atlas keeps the frames of the last room, so a player who walks back finds them uploaded. An atlas of more than 4 pages keeps its size until a room is left that showed at most one page of pixels. After a crowd, up to 64 MB of texture stayed for as long as the player was in the hotel view.

## One test, 30 seconds after a room change

The room canvas starts a timer at each room change. After 30 seconds the atlas starts again at one page when it has more than 4 pages and the canvas shows no frame of a room. That is the hotel view, or a room whose art has not arrived yet. Nothing is shown, so nothing is uploaded again and the picture does not stop. After a crowd of 2,000 avatars the textures fall from 36 MB to 4 MB.

A room that shows frames keeps the atlas as it is. Starting again there would upload every shown frame once more, and the picture would stand still meanwhile. Such a room gives the pages back when it is left, by the rule of 0078.

An atlas of at most 4 pages is never made smaller, because those pages hold kept frames.

## The draw list texture goes too

The draw list texture keeps the most rows that a room ever needed. When the atlas gives pages back, the renderer deletes that texture too, and the next picture makes one of the size it needs.

## Why 30 seconds

A player who leaves a room by mistake, or whom a room sends away, is back within seconds and finds every frame uploaded. A later return uploads the frames again and downloads nothing, because the art cache still holds the files of the last room.
