# Your first plugin

This page makes a plugin `clock`. It adds a toolbar button. The button opens a window with the time.

You need Node.js 22 or newer and the SDK file `volt-plugin-sdk-<version>.tgz` from the owner of the hotel (see [the SDK and its version](README.md#the-sdk-and-its-version)). The commands below use version 1.3.30501.

## 1. Make the project

Put the SDK file in an empty folder and run:

```sh
npx --yes --package=./volt-plugin-sdk-1.3.30501.tgz volt-plugin create plugin clock --sdk ./volt-plugin-sdk-1.3.30501.tgz
cd clock
npm install
```

When the SDK is on npm, the first command is `npx --yes --package=volt-plugin-sdk volt-plugin create plugin clock`.

The new project uses the SDK file by its full path, which is in `package.json`. Keep the file where it is. When you move it, change the path in `package.json` and run `npm install` again.

The id `clock` is also the name of the folder. An id has 3 to 24 lower-case letters and digits, and starts with a letter. `plus`, `admin`, `core`, `volt` and `system` are not allowed, the same as for server plugins, so a plugin with two parts has one id. Every id that the plugin gives starts with its id and a dot, such as `clock.main`.

The project has these files:

| File | What it is |
|---|---|
| `plugin.json` | The manifest: id, name, version, authors (an empty list is fine), the plugin API it needs, the text files and the theme values of the plugin. The build adds the entry file. |
| `src/index.tsx` | The wiring: state, toolbar button and window. Its default export is the plugin. |
| `src/clicks.ts` | Works out what the window shows. It has no Volt calls, so it is easy to read and change. |
| `src/ClicksWindow.tsx` | The window. It gets data and a text function as props, never the whole `volt` object. |
| `src/style.css` | The CSS of the plugin. It takes colours only from theme values. |
| `public/` | Files that the build copies as they are: texts, images and sounds. |
| `vite.config.mjs` | The build settings of the SDK. Keep them. |
| `package.json`, `tsconfig.json` | The packages and the type settings of the project. |

Do not install `react`. The build takes the React of Volt, and `@types/react` gives the types.

## 2. Write the code

The template has a small sample window. Delete `src/ClicksWindow.tsx` and `src/clicks.ts`, because the clock does not use them. Then replace `src/index.tsx` with this:

<!-- sample: docs/plugins/samples/clock/src/index.tsx -->
```tsx
import { Button, Column, definePlugin, Text, Window } from 'volt-plugin-sdk';
import './style.css';

export default definePlugin({
    activate(volt) {
        const time = volt.store(new Date());

        volt.timers.every(1000, () => time.set(new Date()));

        volt.toolbar.add({
            id: 'clock.button',
            icon: volt.asset('img/icon.png'),
            label: 'clock.title',
            onClick: () => volt.windows.toggle('clock.main')
        });

        volt.windows.register('clock.main', () => {
            const now = time.use();

            return (
                <Window title={volt.text('clock.title')} width={260}>
                    <Column gap={2}>
                        <Text>{volt.text('clock.now', { time: now.toLocaleTimeString() })}</Text>
                        <div className="clock-face">{now.toLocaleTimeString()}</div>
                        <Button onClick={() => volt.windows.close('clock.main')}>{volt.text('clock.close')}</Button>
                    </Column>
                </Window>
            );
        });
    }
});
```

- `activate(volt)` runs when Volt starts the plugin. `volt` is the [stable API](extension-points.md).
- `volt.store` keeps a value. A window that reads it with `use()` draws again when it changes.
- `volt.timers.every` runs a function again and again. Volt stops the timer when the plugin stops.
- `Window`, `Column`, `Text` and `Button` are [interface parts](interface-parts.md). They look like Volt and follow the theme of the player.
- The `div` has the class `clock-face`. Replace `src/style.css` with this:

<!-- sample: docs/plugins/samples/clock/src/style.css -->
```css
/* Theme values make the clock follow every theme. Your own colours work too. */
.clock-face {
    padding: 8px;
    border: 1px solid var(--catalog-standard-border);
    border-radius: 4px;
    background: var(--habbo-panel);
    color: var(--clock-face);
    font-size: 24px;
    text-align: center;
}
```

The colours come from theme values, so the clock follows every theme. `--clock-face` is a value of the plugin itself, which `plugin.json` declares in step 3. You can also write your own colours in the CSS. The CSS of a plugin is free.

## 3. Add the texts

Texts go in one file per language. `%time%` is replaced by the value `time`. Start each key with the plugin id and a dot, so it does not clash with a text of the hotel or of another plugin. A text of the hotel with the same key wins over the text of the plugin.

The `label` of a toolbar button is a text key, or a plain text. Volt shows it when the mouse is on the button. The icon is a PNG file; Volt fits it into a square of 37 pixels.

Replace `public/texts/en.json` with this, so the keys of the template are gone:

<!-- sample: docs/plugins/samples/clock/public/texts/en.json -->
```json
{
    "clock.title": "Clock",
    "clock.now": "The time is %time%.",
    "clock.close": "Close"
}
```

Add `public/texts/de.json` for German:

<!-- sample: docs/plugins/samples/clock/public/texts/de.json -->
```json
{
    "clock.title": "Uhr",
    "clock.now": "Es ist %time%.",
    "clock.close": "Schließen"
}
```

Then name both files in `plugin.json`:

<!-- sample: docs/plugins/samples/clock/plugin.json -->
```json
{
    "id": "clock",
    "name": "Clock",
    "version": "1.0.0",
    "authors": ["Your name"],
    "api": "1.3",
    "texts": { "en": "texts/en.json", "de": "texts/de.json" },
    "values": {
        "--clock-face": { "default": "var(--habbo-text)", "description": "The big time in the clock window." }
    }
}
```

`values` declares the theme values of the plugin. Each name starts with `--`, the plugin id and a hyphen. `default` may read a value of the contract, and `description` says where it shows. A theme sets the same name in its `values` to change it.

Volt loads the language of the hotel (`base.locale`), else its base language (`de` for `de-AT`), else `en`. The hotel can replace any text with a text of the same key in its own text files.

## 4. Build

```sh
npm run build
```

The build first runs `volt-plugin check`. It checks `plugin.json`, that each text key in the code is in `texts/en.json`, and the colours and `var()` names in the CSS. It prints `OK`, or each problem with "did you mean" where it can. Then it checks the types and writes the plugin into `dist/`:

- `index-<hash>.js`: the code. The name changes with each build, so a browser never runs an old copy. The build writes the name into `dist/plugin.json` as `entry`.
- `style-<hash>.css`: the CSS of the plugin. The build adds it to `styles` in `dist/plugin.json`.
- The files of `public/`.

Then load the build once without a hotel:

```sh
npx volt-plugin smoke
```

It runs `activate` with a stand-in `volt` object and lists what the plugin adds, such as `toolbar.add clock.button`. It fails when `activate` throws or an id is not the plugin's own. Nothing draws, so check the look in the hotel.

The build is always a production build. It takes React, the Renderer and the shared code of Volt from Volt itself, also inside libraries that you add. A build that would bring its own copy of one of them fails with a message.

## 5. Load it in the hotel

1. Copy the files of `dist/` into the folder `plugins/clock/` of Volt.
2. Add the id to `plugins.enabled` in `ui-config.json`:

<!-- sample: docs/plugins/samples/config/ui-config-plugin.json -->
```json
{
    "plugins.enabled": ["clock"]
}
```

3. Load the hotel page again. The clock button is in the toolbar.

Staff see each plugin in the plugin status window: its version, its state and the last errors. See [Limits and failures](limits.md).

## Next steps

- A theme can replace the toolbar of Volt, and a theme toolbar does not draw the buttons of plugins. So give your window a second way in, for example an entry in the "me" menu (`volt.menus`), a link (`volt.links`) or a chat command (`volt.chat`).

- See each change at once with [development mode](development-mode.md).
- Use more [extension points](extension-points.md): menus, chat commands, settings, events and more.
- Talk to a [server part](messages.md).
