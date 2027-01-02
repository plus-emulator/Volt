# The first room pays only for itself

Accepted on 29 December 2026.

`pnpm check:download-size` counts the scripts and stylesheets of the client that a browser loads for the first room, compressed with Brotli, and how many files they are. It fails above the budget in `apps/hotel/download-budget.json`.

## What counts

The check follows the static imports from `index.html`, and adds their stylesheets and the art worker. A lazy chunk counts only when `firstRoomModules` names it. The list holds nothing but `index.html` today, because the first room needs no lazy chunk. The notice that staff may read the chat shows in the first room of every visit, so its code is a static import and the check counts it.

The build cannot know which lazy chunks a room asks for. Only a browser shows that, so the list needs a measurement after a change to the start of the client.

Fonts and the hotel's own files, such as `skin.css`, do not count. The check fails on any other type of file that has no budget.

Three text files of the hotel start together with the socket: `first-room-texts.txt`, `furniture-names.txt` and `wardrobe.json`. `first-room-files.ts` names them for the client and for the check, which allows three requests. A new file is a choice, so this limit has no room to spare.

The build does not hold the hotel's texts, so the check cannot weigh them. It limits the number of keys in `first-room-text-keys.ts` to 62 instead. The 60 keys of today are 2.6 KB of our test hotel's texts, and 0.7 KB with Brotli. They are the captions of the toolbar, the Me menu, the settings menu and the room tools, the titles of a lost connection, and the mystery tracker.

## The numbers

The first room is room 1 with a player who has no friends, no quest and no plugin. Chrome loaded 140.5 KB in 7 scripts and 7.3 KB in 3 stylesheets with an empty cache. The check gave the same numbers. The byte budgets were about 5 percent higher.

On 30 December 2026 room 11310, with the notice that staff may read the chat on screen, loaded 146.4 KB in 4 scripts and 8.9 KB in 1 stylesheet. The check gives the same numbers. Before, the notice was lazy and brought the parts of the windows with it: the browser loaded 154.9 KB in 6 scripts and 14.3 KB in 3 stylesheets, while the check counted 145.4 KB and 8.8 KB. The budgets are now almost full: 0.6 KB of script and 28 bytes of styles are left.

On 2 January 2027 the scripts grew to 150.2 KB and their budget to 151 KB. The queue of a full room, the first visit, the theme that a hotel chose and the names of the parts that a theme may select can each be the first thing a player sees, so their start cannot wait for a later download. Their windows, texts and art still load when they open.

Each request budget has room for one more file. The bundler decides where shared code goes, so a change to a panel can split one small file off the first room. That must not stop unrelated work. A second new file is a choice, and the check stops it.

Before, the check allowed 300 KB and 40 KB, and did not see the lazy scripts and stylesheets that loaded after the start. The first room then took 156.9 KB in 17 scripts and 10.2 KB in 9 stylesheets.

## How to measure again

Build the client and serve it with Brotli. Open a plain room with an empty cache, wait five seconds and run this in the console:

```js
performance
  .getEntriesByType('resource')
  .filter(({ name }) => /\/client\/.*\.(js|css)$/.test(name))
  .map(({ encodedBodySize, name }) => [name, encodedBodySize]);
```

Every file in that list must be in the check's count. When a lazy chunk is missing there, load it later or name it in `firstRoomModules`.

## Rooms that load more

The check describes a plain first room. These states load lazy chunks on top of it. The numbers follow the static imports of the build:

| State                                                                               | Scripts        | Stylesheets    |
| ----------------------------------------------------------------------------------- | -------------- | -------------- |
| An alert at sign-in, such as the sign-in message that a hotel can switch on         | 4 more, 9.9 KB | 2 more, 4.8 KB |
| A notice on arrival whose text the client writes, such as a friend who comes online | 3 more, 9.9 KB | 2 more, 4.9 KB |
| A player who holds a mystery key                                                    | 1 more, 1.0 KB | 1 more, 0.7 KB |

Most of the first two costs is `window-parts`, which the first window of a session loads anyway.

These costs stay. Most players see none of these states in their first room, and the plain room would have to pay for the code otherwise. `firstRoomModules` does not name these chunks, because it lists what every first room needs. A hotel that shows a sign-in message pays for the alert window at every sign-in.

The staff toolbar count needs no panel script. Opening the staff tools can load extra files.

## Panel commands and packets share one download

The packet schema lists the incoming packets that only open panels need in `panelPackets`. The client loads their readers, the code that applies them and the commands for those panels in one script.

The toolbar can start the download when the pointer enters a button, before the player clicks it. The first command or incoming panel packet also starts the download if necessary. A profile request goes straight to the hotel so the script and the answer can travel together.

While the script loads, the room goes on. Movement, chat and furniture are applied at once. Only these wait, in the order in which they arrived:

- Commands from the panel script and incoming panel packets.
- The few hotel packets that change what a panel packet listed. `CHANGES_TO_PANELS` in `packet-intake.ts` names them. If `inventoryOutdated` overtook the `inventoryListed` before it, the inventory would stay out of date.

A room packet can still overtake a panel packet about the same thing. A player opens a note, and before the script is there somebody removes the note or the player leaves the room. In the old order the window would open and close again. So the client remembers which furniture and which room went away during the wait. It drops a waiting packet about the contents of furniture or about Wired when its furniture or its room went away after it arrived.

If the download fails, the client tries it two more times, 1.5 seconds apart. Everything that waits keeps waiting, in the same order. After the third failure the client discards the waiting panel commands and panel packets. It still applies the waiting hotel packets. The client then asks the player to open the room or window again. A new request retries the download without replaying old commands.

An answer to a command of the panel script is a panel packet, such as the answers about a photo, a quiz or the saved clothes. The script is there before the answer, so nothing waits. The answers for the club windows are panel packets too. Opening such a window also loads the script, so the script and the answer travel together.

The polls of a room are panel packets, because few rooms have one. The first poll of a visit can show a moment later, while the script loads. A poll that waits is dropped when the player leaves the room.

A packet that arrives at sign-in or when a player enters a plain room does not belong in the list. The parts of group badges do not either, because group furniture needs them.

`staffDeskOpened` and `staffReportChanged` are hotel packets for the same reason. The hotel sends the first one to staff at sign-in, and the toolbar counts the reports that nobody handles. If it waited for the first panel, staff would not see that somebody needs help. As panel packets they cost each staff player 14.3 KB in the first room. As hotel packets they cost every player 0.4 KB.

`cinematicOrdered` is a panel packet although it is about the room. Only rooms with a Wired film send it. The first film of a visit can start a moment later, while the script loads, and every other player saves its code. A film that waits is dropped when the player leaves the room.

The hotel holds the player in place during a film, and sends the film once per visit. A film that the client discards therefore leaves the player standing still without a reason. The two retries get a film past a short fault of the connection. When all three tries fail, the player has to leave the room and enter it again, and the notice says so.

## Rejected

- One chunk for everything that the entries share: 3 scripts and 1 stylesheet fewer, but 3.8 KB more in the first room. [Windows share one chunk of parts](0055-window-parts-chunk.md) replaces this: with a group for the first room it is smaller.
- `inlineChunks`, which copies small chunks into their users: 17.6 KB more in the first room and 13 percent more in the whole client. It wraps every module to keep the order.
