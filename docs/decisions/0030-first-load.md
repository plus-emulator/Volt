# The first room downloads only its own art

Accepted on 29 December 2026.

## Every garment is a file

The bundles `hh_human_*` hold the oldest and most worn garments. One hairstyle needed the file with all 39, which is 147 KB. `pnpm convert:assets` now writes `figure/hh_human_hair/6.volt` for the hair with id 6, and does the same for the other bundles whose name starts with `hh_human_`. `hh_human_body` stays whole, because every figure needs most of it.

`Wardrobe` knows this rule too, so `wardrobe.json` did not change. All 7,227 pieces of art in the 12 split bundles show the same pixels in the same place as before.

A figure asks for more files, and a page of hairstyles in the clothes panel asks for one file per hairstyle. Other garments already worked that way.

## Every landscape is a file

`pnpm pack:room-art` writes `packed/landscapes/<id>.volt`. Before, one window loaded all 85 landscapes. The emulator gives a room without a chosen landscape the id `0.0`, so the packer writes the default landscape under that name as well.

## The socket opens before the client has loaded

`connection.ts` is a separate script of less than 1 KB. It reads `hotel-settings.json`, opens the socket and starts the art worker while the browser still downloads the client. The build must name it as an entry, or the bundler would put it back into the large file. `main.tsx` may not use a top-level `await`: the bundler then stops merging shared modules, and the first room then needs about 60 more scripts and stylesheets.

## Rejected

- Another layout for `furniture-names.txt` and `wardrobe.json` saved 3 KB of 129 KB at most.
- A second stylesheet for the skin art that the first room does not show would move 12 KB of 24 KB. That is 60 ms at 1.6 Mbit/s, less than our measurements can tell apart, and panels would open without their look for a moment.
- A service worker would only save the request for the page itself. With the cache headers in `hotel-setup.md` a return visit downloads less than 1 KB besides the socket.
