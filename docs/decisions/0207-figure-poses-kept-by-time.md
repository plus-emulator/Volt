# A figure keeps the poses it used lately

Accepted on 2 January 2027.

A figure keeps the poses it has composed, so a pose that comes back costs nothing. Each figure kept up to 256 poses and dropped them all when it was full. The limit was per figure, so the memory grew with the number of avatars: in a room with 2,000 walking avatars the poses took about 400 MB after ten minutes and kept growing. One kept pose holds about 15 images and a key of about 270 letters, 1.3 kB together.

## Poses are kept by time

A figure now keeps its poses in two groups: the poses of this period and the poses of the period before. A period lasts 240 poses of the animation clock, 20 seconds. When a new pose is needed after the period has ended, the older group is dropped, the newer group becomes the older one and a new period starts. A pose that is found in the older group moves to the newer one. So a pose stays for at least 20 seconds after its last use and is dropped at the first new pose after that.

The avatar passes the number of the pose on the animation clock with each request. A caller without a clock, such as a preview, passes nothing. Its request never starts a new period, and its poses are limited by their number only.

## Why time and not a number

A walking avatar uses about 10 poses in one direction, and other poses after each turn. A small fixed number per figure fits one avatar, but not a figure that many avatars share: many avatars with the same look. Their poses of one moment would push each other out. With time as the limit, a figure keeps what its avatars use now.

A group also never passes 256 poses. A period ends early when its group is full, so a figure never keeps more than 512 poses, and a figure with up to 256 poses in use composes none of them again.

## Merged poses are kept by number only

A silhouette and an avatar with a recolouring effect are drawn as one merged picture for each pose. Each merged picture is new, and the renderer keeps every picture it has drawn until the room changes. A merged pose that is dropped and composed again would take new room in that store each time. So merged poses have their own two groups, which are limited by their number only, and never by time.

## What it costs

A pose that comes back after more than 20 seconds is composed again. In a room with 300 walking avatars, 9% of the requests composed a pose, against 4% before. A period of 10 seconds composed 13% and a period of 5 seconds 18%, for 15% and 30% less memory than 20 seconds.
