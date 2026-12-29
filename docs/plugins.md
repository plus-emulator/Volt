# Write a plugin

A plugin adds a feature to the hotel without changing the client. It is a folder with a `plugin.json` and a Solid 2 component file. It uses only `solid-js`, `@solidjs/web` and `@volt/plugin-api`.

This guide builds one complete plugin, Name call. It rings when another player says your name, and lists who called.

## 1. Start

Clone this repository and run `pnpm install`. Then make the folder `plugins/name-call` with these files. The names of the folder and the package are free. The `id` in `plugin.json` is the real name of the plugin: lower-case letters and digits.

`package.json`

```json
{
  "name": "@volt/name-call",
  "version": "0.0.0",
  "private": true,
  "license": "GPL-3.0-only",
  "type": "module",
  "dependencies": {
    "@solidjs/web": "2.0.6",
    "@volt/plugin-api": "workspace:*",
    "solid-js": "2.0.6"
  },
  "devDependencies": {
    "vite": "8.4.6"
  }
}
```

`tsconfig.json`: copy it from `plugins/lamp-glow`.

`public/icon.png`: a picture for the toolbar, about 40 pixels high. Everything in `public` is copied as it is.

`plugin.json`

```json
{
  "id": "namecall",
  "version": "1.0.0",
  "api": "2.0",
  "texts": {
    "title": "Name call",
    "ring": "Ring when someone says my name",
    "called": "%name% said your name",
    "none": "Nobody has said your name yet."
  }
}
```

`source/plugin.tsx`

```tsx
import type { Plugin } from '@volt/plugin-api';
import { createSignal, For } from 'solid-js';

interface Call {
  readonly name: string;
  readonly text: string;
}

const MOST_CALLS = 20;

export const plugin: Plugin = {
  activate: (hotel) => {
    const { addChatCommand, addPanel, addSetting, addToolbarButton, notices, sounds, state, text, watchSpeech } = hotel;
    const [calls, setCalls] = createSignal<readonly Call[]>([]);
    const canRing = addSetting({ id: 'ring', title: text('ring'), isInitiallyOn: true });

    const panel = addPanel({
      id: 'calls',
      title: text('title'),
      component: () => (
        <ul>
          <For each={calls()} fallback={<li>{text('none')}</li>}>
            {(call) => (
              <li>
                <strong>{call.name}</strong> {call.text}
              </li>
            )}
          </For>
        </ul>
      ),
    });
    addToolbarButton({
      id: 'calls',
      title: text('title'),
      iconUrl: hotel.locateFile('icon.png'),
      count: () => calls().length,
      onPress: panel.open,
    });
    addChatCommand('calls', panel.open);

    watchSpeech(({ speaker, text: words }) => {
      const player = state.player();
      if (!player || speaker.accountId === player.id) return;
      if (!words.toLowerCase().includes(player.name.toLowerCase())) return;
      setCalls((known) => [{ name: speaker.name, text: words }, ...known].slice(0, MOST_CALLS));
      if (!canRing()) return;
      sounds.play('messenger_message_received');
      notices.show(text('called', { name: speaker.name }), undefined, panel.open);
    });
  },
};
```

Run `pnpm install` once more, so the new package finds its dependencies.

## 2. Build

`pnpm build:plugins <folder>` builds every plugin in `plugins` and writes each to `<folder>/<id>`. The builder shares the client's Solid, so a plugin is a few kilobytes. It refuses Solid functions that the client does not share. `apps/hotel/source/shared-modules` lists the shared ones.

`pnpm --filter @volt/name-call exec tsc` checks the types. If the plugin stays in this repository, also add it to `tools/code-rules/source/package-boundaries.ts` and run `pnpm check`.

## 3. Load

Put the built folder on a web server and add its address to `pluginUrls` in the `hotel-settings.json` beside the client:

```json
"pluginUrls": ["/assets/plugins/namecall"]
```

Reload the hotel. The Name call button is in the toolbar, and `:namecall-calls` opens the same panel. The switch is in the settings. Errors of a plugin are in the browser console. After three errors the client stops the plugin and removes everything it added, sounds included. Handlers that hold the hotel up for more than a second count as an error.

## 4. Publish

Raise `version`, build, and give hotels the folder `<id>`. File names change with their content, and the client always asks for a fresh `plugin.json`, so players get an update on their next visit. A plugin on another domain needs a web server that allows the hotel's origin (CORS).

A plugin has the same rights as the client. Hotels should load only plugins they trust.

## What a plugin can do

`packages/plugin-api/source/plugin.ts` describes everything. The most used parts:

| Goal                                    | Use                                                                       |
| --------------------------------------- | ------------------------------------------------------------------------- |
| Open a window                           | `addPanel`                                                                |
| Add a button                            | `addToolbarButton`, with `place: 'roomTools'` for a tool for the room     |
| Add a button about something            | `addButton`, for an avatar, companion, friend, room, furniture or chat    |
| Place a component in the interface      | `addPart` and `addAvatarPart`                                             |
| Add `:<id>-<command>` to the chat       | `addChatCommand`                                                          |
| Read or change what the player types    | `chatField`                                                               |
| Know the player, the room and the purse | `state`                                                                   |
| Follow the room                         | `watchRoom` and `watchSpeech`                                             |
| Let the player point at the room        | `picking`, for furniture, a tile or an area                               |
| Play a sound                            | `sounds.play` for a hotel sound, `sounds.playFile` for a file in `public` |
| Tell or ask the player something        | `notices`                                                                 |
| Open a link or answer one               | `links`; your links start with your id                                    |
| Remember something in this browser      | `storage`                                                                 |
| Run code later                          | `wait` and `repeat`                                                       |

- The client removes everything a plugin adds when the plugin stops. Most `add`, `watch` and `pick` functions also return a function that removes it earlier.
- Create effects in a component, or in `activate` before the first `await`. An effect that throws in `activate` stops the plugin at once.
- Give your own listeners the signal of the plugin, so they end with it: `addEventListener('resize', measure, { signal: hotel.stopSignal })`.
- Plugin sounds follow the player's volume for hotel sounds. Browsers allow no sound before the player's first click.
- Put every text in `texts` and read it with `text`. `%name%` in a text is a value you pass.
- Give the content of a panel a plain size, with `max-inline-size: 100%`. The content is a column in a panel that stays between the purse and the toolbar. What does not fit scrolls. An element with a fixed `block-size` and a smaller `min-block-size` shrinks first.
- Use the shared parts, such as `PushButton`, `TabBar` and `SelectField`, so the plugin follows the hotel's theme.

## Talk to a server part

A plugin may have a server part in the emulator with the same id. Its build writes `messages.json`. Put that file beside `plugin.json` and run `pnpm generate:messages`. It writes `source/generated/messages.ts` with a typed function for each message. `messages.listen`, `messages.send` and `messages.ask` take them. `plugins/delete-furniture` is a small example.

The client starts such a plugin only while the server part runs with the same message version.

Wired boxes of a server part need no plugin in the client. The client draws the form that the server part describes.
