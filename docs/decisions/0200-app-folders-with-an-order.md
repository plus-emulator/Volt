# The app has folders with an order

Accepted on 1 January 2027.

The app held 150 files in one flat folder. The package rules see the app as one unit, so nothing said which file may import which, and a part that draws the room could read the controls of a window.

`apps/hotel/source` now has one folder for each kind of work, and `tools/code-rules/source/app-folders.ts` lists which folders each one may import. `pnpm check` refuses any other import, also of a type, and a folder that is not in the list.

- `hotel-files` reads the files and settings of the hotel. `kept-choices` reads what the browser keeps. They import no other folder.
- `shared-modules` holds the modules that the client shares with its plugins through the import map of the page. It imports no other folder, and no folder imports it. Only the build reads it.
- `room-view` holds the room canvas and the art cache of [0031](0031-benchmark.md). It reads only `hotel-files`.
- `furniture-facts` tells what the files of the hotel say about furniture. It is a folder of its own and not a part of `hotel-files`, because some facts need the art of the room.
- `previews` paints pictures for windows, `interaction` turns the pointer and the keys into commands, `arena` runs a SnowStorm match, and `links` follows the links of the hotel.
- `sounds` plays the sounds and songs of the hotel. It reads only `hotel-files`.
- `controls` builds what the interface gets. Only this folder and the files that start the hotel may import every folder.
- `chat-commands` runs the chat commands of the client. `controls` offers them to the interface, and a command uses the controls, so these two folders import each other.
- `room-rules` follows the room and asks the player a question, or offers a button, when something in it changes. It reads the types of `controls`, and no folder imports it.

The files that start the hotel are the only ones directly in `source`. `app-folders.ts` lists them by name, and `pnpm check` refuses any other file there, so a new file needs a folder.

The app stays one package. Whether `room-view` becomes a package is a later decision.
