# The page names the build, the scripts do not

`index.html` carries the commit of the build in `<meta name="build">`, and the card of `:client` reads it there.

## Why

The commit was a text in one lazy script. The bundler names each file by its content, and each script names the files it loads. So another commit renamed 264 of the 521 files, also when no code had changed. The names in the first scripts then compressed to another size: with seven commit ids the same source gave totals up to 132 bytes apart. `pnpm check:download-size` could pass or fail by luck, and a browser had to load every renamed file again.

Now one source gives the same scripts and stylesheets for every commit. Only `index.html` differs, which the browser asks for at each visit.

# The repository holds the checksums of Node.js

`.node-checksums` holds the SHA-256 values of the Node.js archives that `.agents/setup` can install, one for each processor type. The script checks the archive against this file before it unpacks it as root.

## Why

The script took the list of checksums from the same server, in the same download. Somebody who can change the archive there can change the list too. Now a changed archive stops the script.

## A new version

Change `.node-version` and `.node-checksums` in one commit. Take the two values from `SHASUMS256.txt.asc` of the release, after `gpgv` accepts its signature with the keys of `github.com/nodejs/release-keys`. With a version that the file does not list, the script stops.

# The furniture data says which chest holds credits

The card of a chest shows credits when the chest has the trait `creditChest`. `pack:assets` gives this trait to furniture with the special type 25, which is how the official client tells the two kinds of chest apart. A hotel can add its own credit chest, and the card is right without a change of the client.

A hotel that updates its client packs its assets again. Until then, the card of a credit chest says that it holds furniture.
