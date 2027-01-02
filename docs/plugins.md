# Write a plugin

A plugin adds a feature to the hotel without changing the client. It is a folder with a `plugin.json` and a Solid 2 file, and it may import only `solid-js`, `@solidjs/web` and `@volt/plugin-api`. This guide builds Name call, which rings when someone in the room says your name.

## 1. Make the folder

Clone the client at the version your hotel runs and run `pnpm install`. Make the empty folder `plugins/name-call` with three files.

`plugin.json`: the `id` names the plugin everywhere. It starts with a lower-case letter and holds only lower-case letters, digits and `-`, so it matches `^[a-z][a-z0-9-]*$`. The id `volt` belongs to the client, and an id that another plugin in the hotel already has is refused. `name` is what players read when the plugin is updated. Every other text the player sees belongs in `texts`.

```json
{
  "id": "namecall",
  "name": "Name call",
  "version": "1.0.0",
  "api": "2.0",
  "texts": {
    "title": "Name call",
    "ring": "Ring when someone says my name",
    "none": "Nobody called you yet.",
    "called": "%name% said your name"
  }
}
```

`public/icon.png`: a toolbar picture about 40 pixels high. The build copies `public` as it is.

`source/plugin.tsx`

```tsx
import type { Plugin } from '@volt/plugin-api';
import { createSignal, For } from 'solid-js';

export const plugin: Plugin = {
  activate: (hotel) => {
    const [callers, setCallers] = createSignal<readonly string[]>([]);
    const canRing = hotel.addSetting({ id: 'ring', title: hotel.text('ring'), isInitiallyOn: true });
    const panel = hotel.addPanel({
      id: 'calls',
      title: hotel.text('title'),
      component: () => (
        <ul>
          <For each={callers()} fallback={<li>{hotel.text('none')}</li>}>
            {(name) => <li>{hotel.text('called', { name })}</li>}
          </For>
        </ul>
      ),
    });
    hotel.addToolbarButton({
      id: 'calls',
      title: hotel.text('title'),
      iconUrl: hotel.locateFile('icon.png'),
      count: () => callers().length,
      onPress: panel.open,
    });
    hotel.addChatCommand('calls', panel.open);
    hotel.watchSpeech(({ speaker, text }) => {
      const player = hotel.state.player();
      if (!player || speaker.accountId === player.id || !text.toLowerCase().includes(player.name.toLowerCase())) return;
      setCallers((known) => [speaker.name, ...known].slice(0, 20));
      if (canRing()) hotel.sounds.play('messenger_message_received');
    });
  },
};
```

## 2. Build and load

`pnpm build:plugins dist/plugins` builds every folder in `plugins` into `dist/plugins/<id>`. It shares the client's Solid, so Name call is about 1 KB. It refuses an `id` or `api` that the client would refuse, `import * as Solid`, and every Solid function that `apps/hotel/source/shared-modules` does not list. To check types, copy `package.json` and `tsconfig.json` from `plugins/lamp-glow`, rename the package, and run `pnpm install` and `pnpm --filter <package> exec tsc`.

Copy `dist/plugins/namecall` to `plugins/namecall` beside the hotel's client and add `namecall` to `plugins.enabled` in `hotel-settings.json` ([Set up a hotel](hotel-setup.md)). Reload: the toolbar has a Name call button, `:namecall-calls` opens the panel, and the switch is in the settings.

## 3. Publish

Raise `version`, build, and hand hotels the folder `dist/plugins/<id>`. A hotel with Plus Manager installs it from there. File names change with their content and the client always asks for a fresh `plugin.json`, so players get an update on their next visit. When the message version of the server part changes, players who are inside see that the plugin is being updated, and then a button to reload ([decision 208](decisions/0208-installed-plugins-and-themes.md)). A plugin on another domain is listed in `pluginUrls`. It needs a server that allows the hotel's origin (CORS) and the hotel's Content-Security-Policy. Build against the client version that the hotel runs, because the list of shared functions can change with it.

## The API

`activate` gets one object, [`PluginApi`](../packages/plugin-api/source/plugin.ts), and may be `async`. The `add`, `watch` and `pick` functions return a function that removes the thing again, except `addPanel`, which returns `open` and `close`, and `addSetting`. The [types of avatars, furniture and the rest](../packages/plugin-api/source/hotel-things.ts) name every field that stays the same within one API version. Do not read others.

- `addPanel` adds a window, whose title may be a function when it changes, and `addToolbarButton` a button for the toolbar or, with `place: 'roomTools'`, for the room tools. With `place: 'meMenu'` the button goes in the Me menu.
- `addButton` adds a button to an avatar, companion, friend, furniture, owned furniture, chat line or room listing.
- `addPart` places a component in the room, chat bar, purse, settings, hotel view, a conversation or the avatar or furniture card; `addAvatarPart` above one player. A part in `reception` takes the place of the reception, the picture behind the hotel view, until the plugin removes it. It fills the screen below the toolbar, the purse and the news. On a phone the notices of the client stand on the parts of the chat bar. A panel that such a part opens over them takes `z-index: 1`.
- `addSetting` adds a switch to the settings and returns whether it is on.
- `hideNews` takes the `promotions` or the `bonusRare` off the hotel view and returns a function that shows them again.
- `addChatCommand` answers `:<id>-<command>`, where the command has only lower-case letters and digits; `chatField` reads, changes and suggests what the player types.
- `state` follows the player, club, permissions, rights, room visit, purse, inventory, badges and selection.
- `watchRoom` follows avatars and furniture, also those already there; `watchSpeech` follows chat. `rewordSpeech` shows other words for a line, by the `id` that `watchSpeech` gave. They are plain text of at most 1,000 characters, and an empty text brings the original back ([why](decisions/0237-plugins-reword-chat.md)).
- `textReplacements` shows the texts of the hotel in other words. `watchMissing` gives the texts on the screen that have no replacement yet, each one once. `replace` takes a map from a text to its replacement, and skips one that changes tags, `%name%` places or addresses. `clear` takes them all back, and the client reports the texts on the screen again. Texts of players never come here ([why](decisions/0236-plugins-replace-hotel-texts.md)).
- `picking` lets the player point at furniture, a tile or an area. Its `highlight` marks furniture or avatars with a look, such as `picked`, `chosen` or `pointed`. An unknown look or kind of holder is an error, also the former colours `green`, `blue` and `purple`.
- `lighting` shows lamp light; `turnAvatar` turns the player.
- `warehouse` lets the player choose furniture in the Warehouse and hold it to place it. `loadPages`, `loadPageFurniture` and `loadOfferTitles` read its stock for a picker of your own. A page that the plugin loads also opens in the Warehouse window.
- `notices` shows a notice or asks a question, whose buttons have the hotel's own words unless you give a title. A question with `isDangerous` has a red title bar. `links` opens a link or answers one under `<id>/`.
- A window of `addPanel` opens in the middle and is as wide as its content, or as wide as its `width` in pixels. `LookButton` with the look `danger` is the red button for an action that the player cannot undo.
- `sounds.play` plays a hotel sound, `sounds.playFile` a file from `public`. A hotel sound that already started less than a second ago is skipped, so a reward does not ring twice.
- `storage` keeps values in this browser, and reads them back through a guard such as `isNumber`.
- `messages` talks to the server part; `wait` and `repeat` run code later; `handleKeys` sees keys first.
- `text`, `locateFile`, `locateImage`, `describeCurrency` and the `load…` and `locateBadge` functions give texts, files, names and pictures. `locateFile` finds a file from `public`, and `locateImage` a picture in the hotel's `imageUrl`, which is the place for art that belongs to the hotel. `text` fills `%name%` with a value and chooses a form with `%{count|none|one|%% many}`.
- The package also exports guards and shared parts such as `PushButton`, `LookButton`, `TabBar`, `SelectField` and `NumberInput`, which follow the hotel's theme.
- `loadPanelArt` loads one of the hotel's packed art sheets, such as `reward-track`. Call it in a component. The pictures are then there as CSS variables, such as `--icon-track-reward-gift`. A hotel without the sheet shows no picture.

## Limits

- Create effects, and JSX that reads a signal, in a component or in `activate` before the first `await`. Anywhere else the shared Solid throws an error.
- An answer of the server part that takes more than five seconds gives `undefined`.
- Listeners and timers that a plugin adds to the page itself outlive it, unless they take `hotel.stopSignal`. A stylesheet stays until the page reloads.
- The client and each plugin speak one language. A plugin cannot change links, menus or notices of the client or another plugin ([why](decisions/0034-plugin-reach.md)).
- A plugin runs with the rights of the client. Hotels should load only plugins they trust.

## When a plugin fails

The client catches errors in `activate`, handlers, components, effects and messages, and writes them to the browser console. An error in `activate`, or in an effect that `activate` created, stops the plugin at once; otherwise the third error does. Handlers that hold the page for more than a second within about two count as an error. A stopped plugin loses everything it added, its sounds included, and the rest of the hotel goes on. An endless loop still freezes the page. [Decision 13](decisions/0013-plugins.md) explains the design.

## A server part

Put the `messages.json` that the emulator's build writes beside `plugin.json`, and run `pnpm generate:messages` for typed messages in `source/generated`. A plugin may send only messages whose name starts with its id and a dot, such as `namecall.ring`; the client refuses any other name. The client starts the plugin only while the server part runs with the same message version, and reports its errors there. `plugins/delete-furniture` is a small example.
