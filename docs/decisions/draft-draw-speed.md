# Avatars and the atlas during a room change

Accepted on 30 December 2026.

## At most three avatars get their first pose per update

When the figure art of a room arrives, many avatars are dressed in the same moment, and the next scene update posed all of them in one frame. With 25 avatars that frame took up to 33 ms of script in Chromium slowed four times. Now an update gives at most three avatars their first pose. The others keep waiting, and the scene asks for the next frame at once. An avatar that is already shown is always updated, so walking and dancing never wait.

The limit is a count and not a deadline, because the scene has no clock: it gets the time of the frame only. A first pose takes about the same time for every figure, so a count gives portions of the same size.

We opened rooms of 25 avatars 12 times per round, in 9 alternating rounds in Chromium slowed four times. Frames over 8 ms that were mostly avatar work fell from 9 (4 to 10) to 2 (0 to 4) per round, and the most avatar work in one frame from 14.8 ms (10.8 to 77.5 ms) to 8.1 ms (2.6 to 20.1 ms). Rooms opened in 75 ms against 72 ms, within the spread.

## A stand-in figure waits for an avatar's parts

The official client draws a bare figure, `hd-99999-99999`, at alpha 150 of 255 while the parts of an avatar load, and replaces it when they are ready. It follows the avatar's posture and direction, and leaves out effects, dances, gestures and expressions. We do the same with the hotel's own bare body, which the wardrobe already knows. Every room loads it once, and its poses are cached in its figure art, so all waiting avatars share one pose per posture and direction. The stand-in does not count against the three first poses of an update.

The official client draws a blocked avatar with the same stand-in, in grey instead of white. We do the same: a blocked avatar gets no figure art of its own, and both take one silhouette pose. Like the official client, it merges the figure into one picture before it applies the alpha, so parts that cover each other show no edge. The merged picture is made once per pose and kept, so the draw list needs no new kind of sprite.

## Avatars nearest to the door get their first pose first

When more avatars wait for their first pose than an update allows, the update chooses those nearest to the room's entry tile. A player who enters a room appears at the door, so their own avatar is almost always among the first. The cast keeps the three chosen avatars in one array that it reuses, so the choice allocates nothing per frame.

The player's own avatar comes before all others. The scene learns it from a function that returns the player's account id, which the room stage gives to the room view, the room canvas and the room scene when it creates them. The scene passes it on to the cast with its change callback, in one object, because a constructor takes at most three parameters. The scene still knows nothing of the interface: it gets a number.

## Poses are found without a key string

A figure keeps its composed poses. It used to find them by a string made from every field of the pose, built again for each pose, also when the pose was known: 48 kB per room change. Now it finds them by a number mixed from the same fields, and compares the fields of the poses with that number. A known pose allocates nothing.

The frames of each asset name are listed once per bundle, in a weak map keyed by the bundle's assets. A pose asks the list instead of building one name for each frame. The list lives as long as the bundle and holds at most one entry per name the bundle can make.

## The atlas clears a new texture itself

Firefox fills a texture with zeros before the first upload that covers only part of it, and warns that this may be slow. For the atlas that is 4 MB for each page. The atlas now clears each page of a new texture through a framebuffer, which the graphics card does, and Firefox no longer warns. The draw list texture uploads its whole height when it grows, for the same reason. Other browsers already clear a texture when they make it, so the clear costs them one more pass over the pages, only when the atlas grows.
