# Avatars and the atlas during a room change

Accepted on 30 December 2026.

## At most three avatars get their first pose per update

When the figure art of a room arrives, many avatars are dressed in the same moment, and the next scene update posed all of them in one frame. With 25 avatars that frame took up to 33 ms of script in Chromium slowed four times. Now an update gives at most three avatars their first pose. The others keep waiting, and the scene asks for the next frame at once. An avatar that is already shown is always updated, so walking and dancing never wait.

The limit is a count and not a deadline, because the scene has no clock: it gets the time of the frame only. A first pose takes about the same time for every figure, so a count gives portions of the same size.

We opened rooms of 25 avatars 12 times per round, in 9 alternating rounds in Chromium slowed four times. Frames over 8 ms that were mostly avatar work fell from 9 (4 to 10) to 2 (0 to 4) per round, and the most avatar work in one frame from 14.8 ms (10.8 to 77.5 ms) to 8.1 ms (2.6 to 20.1 ms). Rooms opened in 75 ms against 72 ms, within the spread.

## A stand-in figure waits for an avatar's parts

The official client draws a bare figure, `hd-99999-99999`, at alpha 150 of 255 while the parts of an avatar load, and replaces it when they are ready. It keeps the avatar's posture, direction, effect and dance, and of its actions only wave, sign, carried and used items and the blown kiss. Talking, other expressions and sleep do not show. We do the same with the hotel's own bare body, which the wardrobe already knows. Every room loads it once, and its poses are cached in its figure art, so all waiting avatars share one pose per posture and direction. The stand-in does not count against the three first poses of an update.

The official client draws a blocked avatar the same way, white at alpha 150, on the same bare figure. A dance or a carried item that the avatar had when it was blocked stays; the room drops one that arrives later, as it already did. The scene draws the blocked figure with the stand-in's silhouette, without sleep, typing or the habbicon. Its grey colour in the script is only reached by an image that is a stand-in and blocked at once, which no image is. Like the official client, it merges the figure into one picture before it applies the alpha, so parts that cover each other show no edge. The merged picture is made once per pose and kept, so the draw list needs no new kind of sprite.

## Avatars nearest to the door get their first pose first

When more avatars wait for their first pose than an update allows, the update chooses those nearest to the room's entry tile. A player who enters a room appears at the door, so their own avatar is almost always among the first. The cast keeps the three chosen avatars in one array that it reuses, so the choice allocates nothing per frame.

The player's own avatar comes before all others. Which avatar is the player's own is something the hotel knows, so the room marks it, as it marks a blocked player: it learns the account id when the player is described, and each avatar gets `isOwn`. The scene reads it from the avatar, like every other fact about it.

## Poses are found by one key string

A figure keeps its composed poses and finds them by a string made from every field of the pose. That string was joined from arrays built for each pose, also when the pose was known: 48 kB per room change. Now it is written field by field into one string. A number mixed from the fields, with a comparison of the fields, allocated nothing, but cost 0.4 KB of the first room's script, which is worth more than the garbage it saved.

The number of frames of each asset name is counted once per bundle, in a weak map keyed by the bundle's assets, instead of building a name for each frame on every pose. The count lives as long as the bundle and holds at most one entry per name the bundle can make.

## The atlas clears a new texture itself

Firefox fills a texture with zeros before the first upload that covers only part of it, and warns that this may be slow. For the atlas that is 4 MB for each page. The atlas now clears each page of a new texture through a framebuffer, which the graphics card does, and Firefox no longer warns. The draw list texture uploads its whole height when it grows, for the same reason. Other browsers already clear a texture when they make it, so the clear costs them one more pass over the pages, only when the atlas grows.

## The atlas keeps the frames of the last room

Decision 0039 kept the atlas texture between rooms, but a room change emptied its places, so the next room uploaded all its frames again. Now a room change keeps the places of the last room's frames. When the next room shows the same frame, it takes the old place and uploads nothing. Frames that the next room does not show lose their place at the change after it, so the atlas holds the frames of two rooms at most, as the art cache does. Their space stays used until the atlas is full; then it starts again at the same size with the frames the room shows, as before.

[0235](0235-atlas-gives-spare-pages-back.md) adds a rule for the hotel view. The atlas never passes 16 pages. A room change keeps its size while it has at most 4 pages, because those pages hold kept frames. With more pages, it starts again at one page when the room that is left showed at most one page of pixels. One large room then holds 64 MB only until a small room is left: after a room of 281 different pieces and 60 avatars and two small rooms, the atlas went from 16 pages to 1 or 2, 4 to 8 MB. The rooms of the benchmark never pass 4 pages, so the rule never fires there. A middle room that shows more than one page of pixels keeps a large atlas until a small room follows it.

A visit to the hotel view empties the room two or three times: when the player leaves, when the hotel closes the room and when the next room is ready. Only the first of these is a room change for the atlas. The others find no frame of a room and change nothing, so the frames of the room left stay kept and the rule tests the room that was really left.

Growing still holds the old and the new texture at once, up to 96 MB for a moment from 8 to 16 pages. Only copying on the graphics card keeps the places; growing in smaller steps lowers that moment by at most 16 MB and copies more often, so it stays.

In the benchmark's room changes, a room shares about a quarter of its frame pixels with the room before: uploads fell from 1,389 kB to 1,060 kB per change. Frames from two rooms back are new objects in almost every case, because the art cache has decoded them again, so keeping more rooms would save almost nothing.

## The atlas grows without uploading again

When the art of a room did not fit, the atlas started again at the same size, then at twice the size, and each start uploaded every frame of the room again. While furniture kept arriving, a stream of three seconds started it five times. Now a full atlas makes a texture with twice the pages, copies the old pages into it on the graphics card and keeps every place, so only new frames are uploaded. Only at 16 pages does it start again, once, to drop frames that are no longer shown. A room change starts nothing again. When the atlas is full while it still holds frames of the last room, it first starts again once at the same size, so frames of old rooms never make it grow; only frames the room itself shows make it grow. Starting again at the room change itself was tried, when every page held a shelf and when half of the space was used: the rooms of the benchmark fill half of four pages within two visits, so it started again at every second change and uploaded more than without kept places.

In that stream, at four times slowdown, the starts fell from five to none and the uploads from 14.8 to 27.4 MB to 12.3 to 19.9 MB per stream.

## The bundle worker gets one message per batch

Each art request posted its own message with its own channel. A room entry asks for many bundles in one task, and in Chromium slowed four times those messages took 2.2 to 2.6 ms of that task. Now the requests of one task go to the worker in one message, and the worker answers each bundle as it is ready, on its own port, with a number. That cost fell to 0.5 ms.
