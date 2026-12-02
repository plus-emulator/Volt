# Your first theme

This page makes a theme `sunset`. It changes some colours and an image, adds CSS, and replaces the toolbar with its own.

The hotel lists the themes it offers. Each player picks one in the settings of Volt. A player who did not pick gets the default of the hotel, which is the standard look of Volt unless the owner set another one. See [Offer the theme](#7-offer-the-theme-to-the-players).

You need Node.js 22 or newer and the SDK file from the owner of the hotel (see [the SDK and its version](README.md#the-sdk-and-its-version)).

## 1. Make the project

```sh
npx --yes --package=./volt-plugin-sdk-1.2.30501.tgz volt-plugin create theme sunset --sdk ./volt-plugin-sdk-1.2.30501.tgz
cd sunset
npm install
```

The project has every name of the [contract](contract.md) with its standard value:

| File | What it is |
|---|---|
| `theme.json` | The manifest. `tokens` has every value with its standard value, and `images` has every image that has a standard file. |
| `public/img/` | A copy of each standard image. Change a file to change that image. |
| `public/theme.css` | An empty rule for every public part name. |
| `src/index.tsx` | The code of the theme, with the list of the parts it can replace. |
| `src/style.css` | The Tailwind classes of the theme code. |

A fresh project looks like the standard look of Volt. Change what you need and remove the rest: each value and image that you remove keeps its standard value, also in later Volt versions. You can also keep them: a value or image with its standard value changes nothing. To make the build smaller, remove the whole `images` block and the files in `public/img/` that you do not change.

To see what a value changes, set it to a loud colour such as `#ff00ff`, and look at the hotel. [Development mode](development-mode.md) shows each change at once.

## 2. The four levels

A theme uses as many levels as it needs. The first three need no code.

| Level | In `theme.json` | What it changes |
|---|---|---|
| 1. Values | `tokens` | Colours and other values that have a name. Volt sets them on the page root. |
| 2. Images | `images` | The window frame, the close button, tabs, buttons, form fields, scroll bars and toolbar icons. |
| 3. Free CSS | `styles` | Anything CSS can change. Select the public part names, not the classes of Volt. |
| 4. Code | (`src/index.tsx`) | Any part of the interface, or all of it. The build writes `entry`. |

This is the `theme.json` of the sunset theme:

<!-- sample: docs/plugins/samples/sunset/theme.json -->
```json
{
    "id": "sunset",
    "name": "Sunset",
    "version": "1.0.0",
    "authors": ["Your name"],
    "contract": "1.1",
    "tokens": {
        "--habbo-blue-header": "#b4471c",
        "--volt-card-surface": "#fff1e6",
        "--habbo-tab": "#f3a46b"
    },
    "images": {
        "window.close": "img/window.close.png",
        "window.close.hover": "img/window.close.hover.png",
        "window.close.pressed": "img/window.close.pressed.png"
    },
    "styles": ["sunset.css"]
}
```

- `contract` is the contract version the theme is made for. Volt runs a theme for contract 1.1 on every Volt with contract 1.1 or a newer 1.x.
- **Values.** A value changes the parts of Volt that read it. Some values are read only by a few windows, so a change shows only there. A colour that has no name is changed with free CSS.
- **Images.** An image with the size of the standard image needs only its file. A sliced image of another size also gives its border sizes: `{ "file": "img/frame.png", "slice": [33, 10, 10, 10] }`. The contract page lists which images are sliced.
- `theme.json` names a schema, so an editor checks the names: `"$schema": "./node_modules/volt-plugin-sdk/contract/theme.schema.json"`.

## 3. Free CSS

Theme CSS loads outside every CSS layer of Volt. So a normal rule of the theme wins over every normal rule of Volt and of plugins:

<!-- sample: docs/plugins/samples/sunset/public/sunset.css -->
```css
/* Theme CSS loads outside every layer, so these rules win over the CSS of Volt and of plugins. */
[data-volt-part="window-header"] {
    font-style: italic;
}

[data-volt-plugin="battlepass"] [data-volt-part="button"] {
    filter: hue-rotate(-60deg);
}

/* A rule of Volt with !important needs !important inside this layer. */
@layer volt-theme-force {
    [data-volt-part="tab"] {
        text-transform: uppercase !important;
    }
}
```

- Select the public part names, such as `[data-volt-part="window-header"]`. The classes of Volt can change in any update. The [contract](contract.md) lists all part names.
- Each part of a plugin has `data-volt-plugin="<id>"`, so a theme can restyle one plugin.
- A rule of Volt that has `!important` wins over every theme rule outside a layer. To win over it, write your rule with `!important` inside `@layer volt-theme-force { ... }`.

## 4. Code: replace a part

The code of a theme replaces parts of the interface. Each part has an id, such as `core.toolbar`, `core.navigator` or `core.root` for the whole interface. `src/index.tsx` of a new project lists all ids.

<!-- sample: docs/plugins/samples/sunset/src/index.tsx -->
```tsx
import { defineTheme } from 'volt-plugin-sdk';
import { SunsetToolbar } from './SunsetToolbar';
import './style.css';

export default defineTheme({
    activate(theme) {
        theme.parts.replace('core.toolbar', SunsetToolbar);
    }
});
```

The toolbar of the theme:

<!-- sample: docs/plugins/samples/sunset/src/SunsetToolbar.tsx -->
```tsx
import { useState } from 'react';
import { type PartProps, Place, ThemePicker } from 'volt-plugin-sdk';
import { CreateLinkEvent, VisitDesktop } from 'volt-plugin-sdk/volt';

const buttonClass = 'rounded-md bg-orange-600 px-3 py-1 text-xs font-bold text-white hover:bg-orange-500';

/** The toolbar of the sunset theme. It says where the chat field and the friend bar go, and offers the theme pick. */
export const SunsetToolbar = ({ isInRoom }: PartProps['core.toolbar']) => {
    const [isPickerOpen, setPickerOpen] = useState(false);

    return (
        <div className="absolute right-0 bottom-0 left-0 z-[70] flex h-12 items-center gap-2 bg-gradient-to-r from-orange-900 to-rose-800 px-3">
            <button type="button" className={buttonClass} onClick={() => (isInRoom ? VisitDesktop() : CreateLinkEvent('navigator/goto/home'))}>
                {isInRoom ? 'Hotel' : 'Home'}
            </button>
            <button type="button" className={buttonClass} onClick={() => CreateLinkEvent('navigator/toggle')}>
                Rooms
            </button>
            <button type="button" className={buttonClass} onClick={() => CreateLinkEvent('catalog/toggle/normal')}>
                Shop
            </button>
            <button type="button" className={buttonClass} onClick={() => setPickerOpen(!isPickerOpen)}>
                Theme
            </button>
            {isPickerOpen && (
                <div className="absolute bottom-14 left-3 w-56 rounded-md bg-white p-2">
                    <ThemePicker />
                </div>
            )}
            {isInRoom && <Place name="toolbar.chat-field" className="ml-3 flex h-9 w-[420px] items-center" />}
            <Place name="toolbar.friend-bar" className="tb-right-friend-bar ml-auto" />
        </div>
    );
};
```

- `CreateLinkEvent` opens a link of Volt, the same links that hotel texts use. Some of them: `navigator/toggle`, `navigator/goto/home`, `catalog/toggle/normal`, `inventory/toggle`, `friends/toggle`, `avatar-editor/toggle`, `user-settings/show/audio` and `user-settings/show/other`. `VisitDesktop` leaves the room and goes back to the hotel view.
- `CreateLinkEvent` and `VisitDesktop` come from open access: `volt-plugin-sdk/volt` has the hooks, helpers, stores and components of Volt, and `volt-plugin-sdk/renderer` has the Renderer. Open access can change in a Volt update, so check your theme after each update.
- `Place` marks where Volt draws a part that belongs in this part: here the chat field and the friend bar. Without it, Volt draws them at their standard place.
- Each part gets the props of `PartProps` in the SDK. `core.toolbar` and `core.root` get `isInRoom`, which is false while the hotel view shows. The other parts get no props.
- `VoltPart` draws a part of Volt where your part wants it, for example `<VoltPart id="core.inventory" />` in a theme that replaces `core.root`.
- Volt keeps the work of each part, such as packets and links, outside the part. So a replaced part only draws.
- A window part, such as `core.navigator` or `core.user-settings`, draws only while its window is open. It reads that from the store of Volt through open access, as the part of Volt does. The best start is a copy of the component of Volt: point its imports at `volt-plugin-sdk/volt` and copy its images into the theme. The example theme `lagoon` in the Volt repository replaces `core.user-settings` in this way.
- A theme can do everything a plugin can do. Its code gets the theme API (`theme`), not the `volt` object.
- The toolbar of Volt also draws the toolbar buttons of plugins. A theme toolbar does not draw them, because there is no named place for them yet. A theme that replaces the toolbar should tell the owner which plugins lose their button.

When a replaced part throws an error while it draws, or is not drawn after 3 seconds, Volt draws its own part in that place for the rest of the session. When the code of the theme fails, Volt takes back the whole theme. See [Limits and failures](limits.md).

## 5. The pick in a theme with its own settings

The settings window of Volt has the option "Theme". A theme that replaces the settings window (`core.user-settings`) or the root (`core.root`) should offer the pick itself. The sunset toolbar above does it with the part `ThemePicker`. For your own look, use `theme.choices` of the theme API: `theme.choices.use()` is a React hook that gives the options, the current pick and a notice, and `theme.choices.pick(id)` picks a theme or `standard`.

When a theme does not offer the pick, a player can still go back: open the hotel with `?safe=1` at the end of the address. Volt then starts without plugins and with the standard look. In the settings, the player picks "Standard" or another theme. The pick shows at the next normal start.

## 6. Build

```sh
npm run build
```

The build writes the theme into `dist/`: `theme.json` with the entry file, the code `index-<hash>.js`, the Tailwind classes `style-<hash>.css`, and the files of `public/`. The build adds the Tailwind file at the end of `styles`. The name of your own CSS file is free. The Tailwind classes of a theme go into the same CSS layers as the Tailwind classes of Volt, so a component copied from Volt looks the same in the theme.

## 7. Offer the theme to the players

1. Copy the files of `dist/` into the folder `themes/sunset/` of Volt.
2. Add the id to `theme.choices` in `ui-config.json`. To make it the theme of every player who did not pick, also set `theme.active`:

<!-- sample: docs/plugins/samples/config/ui-config-themes.json -->
```json
{
    "theme.active": "",
    "theme.choices": ["sunset", "liquid-glass"]
}
```

3. Load the hotel page again, and open the settings. The option "Theme" lists "Standard" and the name of each theme from its `theme.json`.

`liquid-glass` in the sample is a theme that comes with Volt. List only the themes that are in the `themes` folder of the hotel.

A pick applies at once, without a new login. Volt keeps it in the browser, per device. A pick that the hotel no longer offers is dropped, and the player gets `theme.active` again. See [Set up a hotel](hotel-setup.md).
