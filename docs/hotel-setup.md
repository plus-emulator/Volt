# Set up a hotel

The client is a folder of static files. This guide adds it to a hotel that already runs PlusEMU with Volt, at `/next/`, so both clients work side by side. The paths are those of the PlusEMU installer: the hotel is in `/var/www/hotel`, with Volt in `client` and the art in `hotel-files`. Replace them if yours differ.

The client needs PlusEMU 1.26.0 or newer. With an older emulator a player cannot use their own avatar. Update the emulator first, or both at the same time.

## 1. Get the sources

You need Git, Node 26.15.1 or later, pnpm 12 and `rsync`. You can also do everything on your own computer and upload the results. Run all commands of this guide in the folder `volt-next`.

```sh
git clone --branch next https://github.com/plus-emulator/Volt volt-next
git clone --depth 1 https://github.com/plus-emulator/Volt-Renderer volt-renderer
git clone --depth 1 https://github.com/plus-emulator/Volt volt-source
cd volt-next
pnpm install
```

pnpm may say that packages await approval. The client does not need them.

The windows, chat bubbles and Wired pictures of Habbo come from the official client. So do the texts of windows that your `ExternalTexts.json` lacks. They are optional: without them the client uses its own plain look. Install the Habbo launcher from habbo.com, find `app.asar` in its folder `resources`, and run `npx @electron/asar extract <app.asar> ../habbo`. The bundles are in the folder that holds `habbo-window-manager-com.hab`.

## 2. Prepare the art

One command converts and packs everything:

```sh
H=/var/www/hotel
pnpm pack:hotel \
  --assets $H/hotel-files/assets \
  --gamedata $H/hotel-files/gamedata \
  --configuration $H/client/configuration \
  --renderer ../volt-renderer \
  --habbicons $H/hotel-files/habbicons/habbo-225e1f8a \
  --official <folder with the official bundles> \
  --images $H/hotel-files/c_images
```

Leave out `--habbicons` or `--official` if you do not have them. Use the newest official client, because an older one lacks some pictures. The command then names the stylesheets it leaves out, and the client draws its plain look for them. When art in a bundle is damaged, the command names the bundle or the stylesheet and fails. Copy the bundles again. The first run takes a few minutes for 17,700 bundles. Later runs take seconds, because they skip bundles that did not change. When an update brings a new converter, the next run converts every bundle again. Run the command again after you add furniture or change the texts. Volt's own files stay as they are.

- `assets` holds the `.hab` or `.nitro` bundles in `figure`, `furniture`, `effect` and `pet`. Each gets a `.volt` file beside it, so a `.hab` and a `.nitro` file in one folder may not share a name. The client loads only those, so a server that does not run Volt does not need the sources. The bundles `hh_human_*` hold many garments each, so they become a folder with one file per garment; only `hh_human_body` stays whole.
- `gamedata` holds `FurnitureData.json`, `FigureData.json`, `FigureMap.json`, `HabboAvatarActions.json`, `EffectMap.json`, `ProductData.json` and `ExternalTexts.json`.
- Include the Wired menu texts in `ExternalTexts.json`. The packer writes `wired-texts.txt` separately so only players who open Wired need to download it.
- `configuration` holds Volt's `pets.json` and `ui-config.json`.

`package.json` lists the single steps as `convert:assets` and `pack:*`. Each prints what it needs when you run it without arguments.

`images` is the folder with the hotel images. The command adds the icons of currencies (`wallet`) and effects (`effects`) from the official client when they are missing, and leaves the ones you have. To use your own currency icons, copy them first:

```sh
cp -r $H/hotel-files/images/wallet $H/hotel-files/c_images/
```

Each file is `<number>.png`. Add the missing ones if your hotel has more currencies. Without the official client, copy the effect icons from Volt:

```sh
cp -r ../volt-source/src/assets/images/avatareditor/effects $H/hotel-files/c_images/
```

Image editors often leave their notes in a file: an icon of 20 by 20 pixels can weigh 24 KB, of which 0.6 KB is the picture. `magick mogrify -strip <file>` removes the notes.

## 3. Build the client

```sh
pnpm build
pnpm build:plugins dist/plugins
pnpm build:themes dist/themes
rsync -a --delete --exclude /hotel-settings.json --exclude /plugins --exclude /themes --exclude /configuration apps/hotel/dist/ $H/next/
rsync -a --delete apps/camera/dist/ $H/camera-page/
rsync -a dist/plugins/ $H/next/plugins/
rsync -a dist/themes/ $H/next/themes/
```

To update, run `git pull`, `pnpm install`, the command of step 2 and these commands. They keep your `hotel-settings.json`, and the plugins and themes that you added. Leave out the last two commands when Plus Manager installs the plugins and themes: it does not update a folder whose files someone else changed.

## 4. Write the settings

Create `/var/www/hotel/next/hotel-settings.json`:

```json
{
  "socketUrl": "/ws",
  "assetUrl": "/hotel-files/assets",
  "furnitureIconUrl": "/hotel-files/c_images/hof_furni/icons",
  "imageUrl": "/hotel-files/c_images",
  "soundUrl": "/hotel-files/assets/sounds",
  "sampleUrl": "/hotel-files/c_images/hof_furni/mp3",
  "plugins.enabled": ["lampglow"],
  "theme.choices": ["liquid-glass", "cyberpunk"],
  "recycler": { "slotCount": 8, "ducketPrice": 10 }
}
```

| Setting                 | What it is                                                                                                                                                                                                                                                                                       |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `socketUrl`             | The emulator's WebSocket. Use the address in `socket.url` of Volt's `renderer-config.json`                                                                                                                                                                                                       |
| `assetUrl`              | The folder given as `--assets`                                                                                                                                                                                                                                                                   |
| `furnitureIconUrl`      | Furniture icons, `<class name>_icon.png`                                                                                                                                                                                                                                                         |
| `imageUrl`              | Hotel images, with `album1584`, `catalogue`, `client_static`, `dailytasks`, `effects`, `Events`, `furniextras`, `Giftcards`, `guilds`, `Habbo-Stories`, `habboway`, `newroom`, `notifications`, `perk`, `playlist`, `Quests`, `reception`, `safetyquiz`, `talent`, `targetedoffers` and `wallet` |
| `soundUrl`              | Hotel sounds, such as `credits.mp3`                                                                                                                                                                                                                                                              |
| `sampleUrl`             | Songs and furniture sounds, `sound_machine_sample_<number>.mp3`                                                                                                                                                                                                                                  |
| `plugins.enabled`       | Optional: the ids of the plugins in the folder `plugins` to load, such as `["lampglow"]`                                                                                                                                                                                                         |
| `pluginUrls`            | Optional: addresses of plugins that are somewhere else, each a folder with a `plugin.json`                                                                                                                                                                                                       |
| `theme.choices`         | Optional: the ids of the themes in the folder `themes` that a player may choose in Other settings. `dist/themes` holds Liquid glass and Cyberpunk                                                                                                                                                |
| `theme.active`          | Optional: the id of the theme for players who did not choose one. Without it they get the standard look                                                                                                                                                                                          |
| `theme.standard`        | Optional: `false` takes the standard look out of the choice. It stays when there is no other theme                                                                                                                                                                                               |
| `recycler`              | The recycler's `slotCount` (1 to 8) and `ducketPrice`, as set in the emulator                                                                                                                                                                                                                    |
| `logoutUrl`             | Optional: the page that logs a player out. Without it Log out ends the connection and tells the website                                                                                                                                                                                          |
| `faqUrl`                | Optional: the hotel's safety FAQ (`cfh.faq.url`). Without it Help shows no such link                                                                                                                                                                                                             |
| `botHelpUrl`            | Optional: the hotel's help on bots (`link.format.bots.help`). Without it a bot's speech window shows no such link                                                                                                                                                                                |
| `habboPagesUrl`         | Optional: the folder of Habbo pages, as in `habbopages.url` of Volt's `ui-config.json`. A link `habbopages/<path>` opens `<habboPagesUrl><path>` with its headings, bullets and links. Without it such links show a message                                                                      |
| `hasQuests`             | Optional: `false` hides Quests in the Progression menu, as `toolbar.hide.quests: true` does in Volt's `ui-config.json`                                                                                                                                                                           |
| `hasDailyTasks`         | Optional: `false` hides Daily tasks in the Progression menu and stops links to it, as `dailytasks.enabled: false` does in Volt                                                                                                                                                                   |
| `hasGroupBlocking`      | Optional: `true` lets the managers of a group block players, as `group.blocking.enabled` in the emulator. Without it there is no such button                                                                                                                                                     |
| `isCitizenshipPromoted` | Optional: `true` shows a box under the purse that opens the citizenship talents, as `talentpromo.track: citizenship` does in the official client. The box goes away at the highest level                                                                                                         |
| `ducketLimit`           | Optional: the most duckets a player can hold, as `duckets.soft_limit` of the official client. Claiming earnings above it first asks the player                                                                                                                                                   |
| `respectRefillPrice`    | Optional: the duckets a player pays for new respects, as `respect.replenish.cost` in the emulator. Without it: 20                                                                                                                                                                                |
| `hotelNews`             | Optional: `textColor`, `etchingColor` (`#rrggbb`) and `etchingSide` (`top`, `bottom`) of the hotel news, as `landing.view.common.*` in Volt's `ui-config.json`. Without it: black text, white edge below                                                                                         |
| `campaigns`             | Optional: what the client shows of community goals, room competitions, daily quests and the quest calendar. See step 10                                                                                                                                                                          |

All settings marked optional may be left out, the others are required. Plus Manager writes the settings that start with `plugins.`, `theme.` and `marketplace.` itself ([Plugins and themes](#10-plugins-and-themes)). An address is an `http` or `https` address or a path of the same website, and `socketUrl` may also start with `ws` or `wss`. None may hold a user name or a password. When a value is missing or wrong, the hotel does not open and the browser console names the first such setting. Some plugins also need their server part in the emulator; without it they do not start.

## 5. Serve the files

Use HTTPS with HTTP/2 and compression. Over HTTP/1.1 slow art keeps panels from opening. For nginx, add this to the hotel's `server` block, beside `location /client/`:

```nginx
location /next/ {
    alias /var/www/hotel/next/;
    index index.html;
    expires -1;
    location ~ ^/next/(client|(plugins|themes)/[^/]+/(releases/[^/]+/)?assets)/ { expires max; }
}
```

Then run `nginx -t && systemctl reload nginx`. The installer's site already has HTTP/2, compression, the WebSocket and `/hotel-files/`. Its compression uses nginx's fastest level, so also add `gzip_comp_level 6;` to the `server` block: the first room then downloads 58 KB less. Running the installer again rewrites its site file, so add both again afterwards.

A hotel without the installer also needs this in the `server` block:

```nginx
listen 443 ssl;
http2 on;
gzip on;
gzip_types text/plain text/css application/json application/javascript text/javascript;
gzip_comp_level 6;

location /hotel-files/ { alias /var/www/hotel/hotel-files/; expires 7d; }
location = /ws {
    proxy_pass http://127.0.0.1:2096;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_read_timeout 1d;
}
```

With another web server, let browsers keep `next/client` and the `assets` folder of each plugin and theme for a year, because a changed file there gets another name, and the art for a day or more. Send `Cache-Control: no-cache` with an `ETag` for everything else in `next`. A player who returns then downloads less than 6 KB.

### The camera

PlusEMU draws every photo and room picture itself, in its `CameraRenderer` service. Without it, the client only says "The hotel did not take this photo" or "The hotel did not save this picture", and the emulator logs `Camera renderer is not configured`.

1. Start the service as `CameraRenderer/README.md` in the emulator's folder says, with `CAMERA_RENDERER_SECRET` set to a random secret of at least 32 characters. Set `CAMERA_ASSET_LAYOUT` to `volt`, `CAMERA_PAGE_ROOT` to the folder `camera-page` of step 3, `CAMERA_ASSET_ROOT` to the folder that the client reads as `assetUrl`, and `CAMERA_ICONS_ROOT` to the folder of `furnitureIconUrl`. This needs a PlusEMU that sends the room as packets; an older one cannot use this page. Restart the service after every update of the page. Its folder of hotel images must hold `Habbo-Stories` with a picture for every photo effect. While one is missing, the service refuses every photo and logs `Missing camera asset`.
2. In the emulator's `Config/config.json`, set `Camera.Bearer` to the same secret. The emulator refuses every capture while the bearer is shorter than 32 characters. `Camera.RendererUrl` stays `http://127.0.0.1:3921/render` unless the service runs elsewhere: it must be a private `http` address that ends in `/render`.
3. Restart the emulator.
4. Serve the emulator's `Camera.OutputDirectory` at `/camera/`, with GET and HEAD only, no directory listing and `X-Content-Type-Options: nosniff`. The client loads photos from `/camera/<id>.png` and room pictures from `/camera/thumbnail/<room id>.png`.

## 6. Let players in

Send a player to `/next/?sso=<ticket>`, with the ticket the website gives to PlusEMU. Add `&room=<id>` to start in a room. To make this the hotel's client, let the website's play page open `/next/` instead of `/client/`.

Plain grey shapes in a room stand for furniture and avatars without art. If something is missing, open the browser's developer tools. The network list shows each file that answers 404, and the console says why a plugin did not start.

## 7. Fill the hotel view

The hotel view shows four pictures from the folder `reception` in `imageUrl`: `sky.png` fills the width and is repeated sideways, `left.png` and `right.png` stand in the bottom corners, and `logo.png` hangs from the top. The player's avatar stands 118 pixels from the left and 34 pixels from the bottom of `left.png`. Without the pictures the client draws a plain night sky.

The plugin `hotelscene` shows a picture of the whole hotel instead, with areas that open rooms. It needs its server part in the emulator and five pictures in the folder `reception/scenes` of `imageUrl`: `sunrise.png`, `day.png`, `sunset.png`, `evening.png` and `night.png`. Each is 3000 by 1185 pixels with a transparent sky, and all five show the same buildings in the same places. Volt's version of the plugin has them in `art/scenes`:

```sh
mkdir -p $H/hotel-files/c_images/reception
cp -r <folder of Volt's hotelscene plugin>/art/scenes $H/hotel-files/c_images/reception/
```

Add `plugins/hotelscene` to `pluginUrls`. When a picture is missing, players see the normal hotel view at that moment of the day, until they load the hotel again.

The playlist editor shows five pictures from the folder `playlist` in `imageUrl`: `title_mymusic.gif`, `title_playlist.gif`, `background_get_more_music.gif`, `background_preview_playing.gif` and `background_add_songs.gif`. They are the official files of the same names. Without the pictures the editor shows its plain colours.

The box of a group in its home room needs `guilds/group_bg.png` and `Events/event_bg_contracted.png` in `imageUrl`. Without them its words stand on the room without a background.

The news comes from the table `server_landing`, with pictures in `imageUrl`.
The link `badge/request/<code>` makes the button give a badge once. The code is a row of the table `badge_requests`, and its badge must be in `badge_definitions`.

## 8. Measure the speed

`pnpm benchmark` builds a page that measures the client's drawing on the device that opens it, and serves it with the art from `HOTEL_ART`, by default `http://127.0.0.1:8099`. The page needs no emulator. Press Start, wait a minute and copy the table.

To put the page on a hotel's website, serve `tools/benchmark/dist` from the same address as the asset folder, which must be at `/assets`. Chrome tells the exact JavaScript memory only if the page and its scripts carry the headers `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp`.

- Frame times never fall below the time between two pictures of the display. The script time shows how much room is left.
- The display rate is measured once, before the first room. Frames also count as dropped when a display lowers its rate to save power.
- The first run downloads the art, so its rooms open later than in the next run.
- The panels of the client are not part of the page.

## 9. Tell browsers what the page may load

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
| Hosts of billboard pictures                    | `img-src`                                                               |
| The plugin HabboRetros                         | `frame-src 'self' https://habboretros.com`, next to the YouTube address |
| A website on another host that frames the page | `frame-ancestors`                                                       |

`data:` stays, because the packed stylesheets hold small pictures. `require-trusted-types-for 'script'` is not possible: Solid makes its elements from HTML text, and the client then does not start.

### Pictures from other websites

A billboard loads its picture from the address that a member of staff gave it. The host of that picture sees the IP address of every player in the room, and can change the picture later. The emulator allows every host until you name some. List them, separated by commas, in the row `room.background.allowed_hosts` of the table `server_settings`, and put the same hosts in `img-src`. The hosts must send `Access-Control-Allow-Origin`.

The client does not draw a picture file of more than 16 million pixels. The billboards of one room share 8 million drawn pixels, which is four pictures of 1920 by 1080. A picture that no longer fits is left out.

### The ticket

The client takes the ticket out of the address as soon as it has read it. The first request still carries it, so keep `sso` out of the access logs and let tickets expire soon.

## 10. Run a campaign

The emulator holds the goals, competitions, quests and treasure hunts. Each belongs to a row of the table `campaigns`, and nobody sees it before that campaign runs. The quests of the day have no campaign: they are off until the row `quests.daily_choices` in `server_settings` is more than 0. It is the number of easy and of hard quests for each day, for example 3. The switched off campaigns `example_goal`, `example_vote`, `example_competition` and `example_hunt` show how to fill the tables.

The setting `campaigns` in `hotel-settings.json` says where the client shows them:

```json
"campaigns": {
  "widgets": [
    { "slot": 1, "kind": "communityGoal", "shopPage": "frontpage" },
    { "slot": 3, "kind": "dailyQuest", "startsAt": "2030-12-01T00:00:00Z", "endsAt": "2030-12-25T00:00:00Z" },
    { "slot": 4, "kind": "custom", "elements": [
      { "kind": "title", "text": "Build a temple" },
      { "kind": "enterRoom", "text": "Enter your room", "enteredText": "You take part", "competitionCode": "africaDesert" }
    ] }
  ],
  "shopPages": { "africaDesert": "frontpage" },
  "seasonalCalendar": {
    "campaignPrefix": "xmas2013",
    "pointsType": 5,
    "dayCount": 24,
    "rareTeasers": [{ "day": 1, "pictureName": "xmas13_rareteaser_1", "shopPage": "frontpage" }]
  },
  "newPlayerQuests": { "campaign": "introduction", "delaySeconds": 30 }
}
```

| Field              | What it is                                                                                                                                                                                                                                        |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `widgets`          | The widgets on the hotel view, at most 24. `slot` 1 is above the news, 2 and 4 are in the wide column before and after the promotions, 3 and 5 are in the narrow column, and 6 is at the bottom. `startsAt` and `endsAt` are optional             |
| `shopPages`        | For each competition, the shop page with the furniture it needs                                                                                                                                                                                   |
| `seasonalCalendar` | The quest calendar that opens in the place of Quests, and by itself at the first login of a day. `campaignPrefix` starts the category of each quest, `dayCount` is the length, and `pointsType` is the currency shown beside the offer of the day |
| `newPlayerQuests`  | The quest category that starts by itself for a player who never had a quest, so many seconds after the first room                                                                                                                                 |

These are the kinds of widget. A text is the key of an official text, or your own words.

| Kind            | Shows                                                | Fields                                   |
| --------------- | ---------------------------------------------------- | ---------------------------------------- |
| `communityGoal` | The goal the whole hotel works on, with its meter    | `shopPage` (optional)                    |
| `teamGoal`      | The goal of two teams against each other             |                                          |
| `goalVote`      | The choice between two sides                         |                                          |
| `goalPrizes`    | The prizes of the goal and the rank of the player    |                                          |
| `dailyQuest`    | The quest of the day                                 |                                          |
| `hallOfFame`    | The ten best players of a goal or a room competition | `goalCode`, `competitionCode` (optional) |
| `custom`        | Your own list of `elements`, at most 20              | `elements`                               |

An element is one of these: `title`, `caption`, `subcaption`, `text` and `goalTimer` with `text`; `timer` with `text` and `endsAt`; `picture` with a `path` in `imageUrl`; `badge` with `text` and `badgeCode`; `link` and `button` with `text` and `link`; `competitionRoom` with `text` and `competitionCode`; `enterRoom` with `text`, `enteredText` and `competitionCode`; `onlineGoal` with `code` and `badgeCode`; and `dailyQuest`, `goalScore`, `onlineMeter` and `spacing` without fields.

A link `treasurehunt/<hunt>/<step>` finds a step of a treasure hunt, and `navigator/competition/<id>` lists the rooms of a competition. Put them in a button, in the news or in a bot.

The pictures of the meters and prizes are in the folder `reception` in `imageUrl`, and those of a quest calendar in `<campaignPrefix>_quest_calendar`. A picture that is missing is left out.

When a part of `campaigns` is wrong, the hotel opens without that part and the browser console names it.

## 11. Plugins and themes

A plugin is a folder in `next/plugins` and a theme a folder in `next/themes`. Any of them can be added while the hotel runs. [Write a plugin](plugins.md) and [Write a theme](themes.md) show how to make one.

By hand: copy the folder, add its id to `plugins.enabled` or `theme.choices`, and players have it on their next visit.

With Plus Manager 0.14 or later, set these values in its `.env` and restart it:

```sh
CLIENT_PATH=/var/www/hotel/next
CLIENT_UI_CONFIG=/var/www/hotel/next/hotel-settings.json
```

The account of Plus Manager must be able to write `hotel-settings.json` and the folders `plugins`, `themes` and `configuration` in `next`. Make the three folders first. `volt-versions.json` comes with the build and tells Plus Manager which plugins and themes fit.

Plugins and themes that were made for the first Volt do not fit. Plus Manager says so, and offers the version for this client when its maker has one. When you move a hotel from the first Volt, copy the settings that start with `plugins.`, `theme.` and `marketplace.` from its `ui-config.json` to `hotel-settings.json`. Otherwise Plus Manager shows a plugin as on while this client does not load it. Switching it off and on also helps.

| Setting                 | What Plus Manager writes there                                             |
| ----------------------- | -------------------------------------------------------------------------- |
| `plugins.purged`        | Plugins whose data was deleted, so that browsers forget it too             |
| `marketplace.revision`  | A number that goes up when players should load the hotel again             |
| `marketplace.notify`    | `false` when the hotel does not want to tell players about that            |
| `marketplace.launchUrl` | The page of the website that opens the hotel. The button Reload goes there |

When you put each build of the client in a new folder, keep `hotel-settings.json`, `plugins`, `themes` and `configuration` in a folder of their own and serve them at the same addresses with an `alias`. Otherwise the next build takes the installed plugins away. Copy `volt-versions.json` to that folder with every build.
