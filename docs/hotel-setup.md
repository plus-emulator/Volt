# Set up a hotel

The client is a folder of static files. It needs a PlusEMU emulator and the hotel's art in the client's own format.

## 1. Build the client

`pnpm build` writes the client to `apps/hotel/dist`. Serve that folder with compression and, like the asset folder, over HTTP/2: over HTTP/1.1 slow art keeps panels from opening. `pnpm build:plugins <folder>` builds the plugins.

Edit `hotel-settings.json` in the served folder:

| Setting            | What it is                                                             |
| ------------------ | ---------------------------------------------------------------------- |
| `socketUrl`        | The emulator's WebSocket                                               |
| `assetUrl`         | The asset folder described below                                       |
| `furnitureIconUrl` | Furniture icons, `<class name>_icon.png`                               |
| `imageUrl`         | Hotel images, with `album1584`, `catalogue`, `newroom` and `reception` |
| `soundUrl`         | Hotel sounds                                                           |
| `sampleUrl`        | Songs and furniture sounds                                             |
| `pluginUrls`       | Addresses of plugins to load                                           |
| `themes`           | Themes a player may choose, each with a `title` and a `stylesheetUrl`  |
| `recycler`         | The recycler's `slotCount` and `ducketPrice`, as set in the emulator   |

## 2. Convert the art

Put the `.hab` or `.nitro` bundles in the asset folder, in `figure`, `furniture`, `effect` and `pet`. Then run `pnpm convert:assets <asset folder>`. It writes a `.volt` file beside each bundle and skips bundles that did not change. The bundles `hh_human_*` hold many garments each, so they become a folder with one file per garment; only `hh_human_body` stays whole. The client loads only `.volt` files, so the server does not need the sources.

## 3. Pack the rest

These commands fill the folder `packed` in the asset folder. Run them again when their source changes.

| Command                                                        | Source                                                                        |
| -------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `pnpm pack:assets <gamedata folder> <packed>`                  | `FurnitureData.json`, `FigureData.json`, `ExternalTexts.json` and five others |
| `pnpm pack:room-art <renderer art folder> <packed>`            | `packages/assets/src/assets` of Volt-Renderer                                 |
| `pnpm pack:skin <window manager bundle> <packed>`              | `habbo-window-manager-com.hab` of the official client                         |
| `pnpm pack:bubbles <chat bundle> <packed>/bubbles`             | `habbo-free-flow-chat-com.hab` of the official client                         |
| `pnpm pack:photo-effects <ui settings> <hotel texts> <packed>` | The camera effects in Volt's `ui-config`                                      |
| `pnpm pack:pictures <room object bundle> <packed>/pictures`    | `habbo-room-object-visualization-lib.hab` of the official client              |
| `pnpm pack:habbicons <habbicon folder> <hotel texts> <packed>` | The habbicon art                                                              |
| `pnpm pack:snowstorm <folder with bundles> <asset folder>`     | `habbo-games-com.hab` and `habbo-room-object-visualization-lib.hab`           |

The client loads the hotel's own images as they are. Image editors often leave their notes in a file: a currency icon in `wallet` of 20 by 20 pixels can weigh 24 KB, of which 0.6 KB is the picture. `magick mogrify -strip <file>` removes the notes.

## 4. Fill the hotel view

The hotel view shows four pictures from the folder `reception` in `imageUrl`: `sky.png` fills the width and is repeated sideways, `left.png` and `right.png` stand in the bottom corners, and `logo.png` hangs from the top. The player's avatar stands 118 pixels from the left and 34 pixels from the bottom of `left.png`. Without the pictures the client draws a plain night sky.

The news comes from the table `server_landing`, with pictures in `imageUrl`.

## 5. Let browsers keep the files

A player who returns downloads less than 6 KB when the server sends these `Cache-Control` headers:

| Files                                  | Header                                | Why                                   |
| -------------------------------------- | ------------------------------------- | ------------------------------------- |
| `client`                               | `public, max-age=31536000, immutable` | A changed file gets another name      |
| The asset folder                       | `public, max-age=86400`               | New art appears within a day          |
| `index.html` and `hotel-settings.json` | `no-cache`, with an `ETag`            | They name the files of the last build |

## 6. Let players in

Send a player to `/?sso=<ticket>`, with the ticket the website gives to PlusEMU. Add `&room=<id>` to start in a room.

## 6. Measure the speed

`pnpm benchmark` builds a page that measures the client's drawing on the device that opens it, and serves it with the art from `HOTEL_ART`, by default `http://127.0.0.1:8099`. The page needs no emulator. Press Start, wait a minute and copy the table.

To put the page on a hotel's website, serve `tools/benchmark/dist` from the same address as the asset folder, which must be at `/assets`. Chrome tells the exact JavaScript memory only if the page and its scripts carry the headers `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp`.

- Frame times never fall below the time between two pictures of the display. The script time shows how much room is left.
- The display rate is measured once, before the first room. Frames also count as dropped when a display lowers its rate to save power.
- The first run downloads the art, so its rooms open later than in the next run.
- The panels of the client are not part of the page.

## 7. Tell browsers what the page may load

A Content-Security-Policy limits the damage of a fault in the client or in a plugin, and keeps the pictures of strangers out. Send this header with `index.html` only, on one line:

```
Content-Security-Policy:
  default-src 'none';
  script-src 'self' <hashes>;
  style-src 'self';
  img-src 'self' data:;
  font-src 'self';
  connect-src 'self';
  media-src 'self';
  worker-src 'self';
  frame-src https://www.youtube-nocookie.com;
  base-uri 'none';
  form-action 'none';
  frame-ancestors 'self'
```

`<hashes>` allows the two scripts inside `index.html`. They change with a build, so print them again after each one. The web server must not rewrite the page.

```
node -e "const { createHash } = require('node:crypto'); const page = require('node:fs').readFileSync('apps/hotel/dist/index.html', 'utf8'); console.log([...page.matchAll(/<script(?: type=.importmap.)?>([^]*?)<\/script>/g)].map(([, code]) => '\'sha256-' + createHash('sha256').update(code).digest('base64') + '\'').join(' '))"
```

Add what your hotel keeps elsewhere:

| What                                           | Add it to                                                               |
| ---------------------------------------------- | ----------------------------------------------------------------------- |
| `socketUrl` on another host                    | `connect-src`, as `wss://<host>`                                        |
| `assetUrl` on another host                     | `connect-src`, `img-src`, `style-src` and `media-src`                   |
| Icons and images on another host               | `img-src` and `connect-src`                                             |
| Sounds and songs on another host               | `media-src` and `connect-src`                                           |
| Plugins on another host                        | `script-src`, `style-src`, `img-src` and `connect-src`                  |
| Themes on another host                         | `style-src`, and `img-src` for their pictures                           |
| Hosts of billboard pictures                    | `img-src`                                                               |
| The plugin HabboRetros                         | `frame-src 'self' https://habboretros.com`, next to the YouTube address |
| A website on another host that frames the page | `frame-ancestors`                                                       |

`data:` stays, because the packed stylesheets hold small pictures. `require-trusted-types-for 'script'` is not possible: Solid makes its elements from HTML text, and the client then does not start.

### Pictures from other websites

A billboard loads its picture from the address that a member of staff gave it. The host of that picture sees the IP address of every player in the room, and can change the picture later. The emulator allows every host until you name some. List them, separated by commas, in the row `room.background.allowed_hosts` of the table `server_settings`, and put the same hosts in `img-src`. The hosts must send `Access-Control-Allow-Origin`.

The client does not draw a picture file of more than 16 million pixels. The billboards of one room share 8 million drawn pixels, which is four pictures of 1920 by 1080. A picture that no longer fits is left out.

### The ticket

The client takes the ticket out of the address as soon as it has read it. The first request still carries it, so keep `sso` out of the access logs and let tickets expire soon.
