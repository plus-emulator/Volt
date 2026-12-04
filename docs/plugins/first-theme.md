# Your first theme

This page makes a theme `sunset`. It changes some colours and an image, adds CSS, and replaces the toolbar with its own.

The hotel lists the themes it offers. Each player picks one in the settings of Volt. A player who did not pick gets the default of the hotel, which is the standard look of Volt unless the owner set another one. See [Offer the theme](#7-offer-the-theme-to-the-players).

You need Node.js 22 or newer. The SDK is the npm package `@atom-retros/volt-plugin-sdk` (see [the SDK and its version](README.md#the-sdk-and-its-version)).

## 1. Make the project

```sh
npx --yes @atom-retros/volt-plugin-sdk create theme sunset --level 4
cd sunset
npm install
```

`--level` sets how much the new theme has. Levels 1 to 3 need no code and no build: the folder is the theme as it is deployed, and `npm run check` checks it. Level 4 adds code, and `npm run build` builds it into `dist/`. Without `--level`, the theme has level 3.

| Level | Files |
|---|---|
| 1. Values | `theme.json` with the values that change most of the look: the shared colours, the windows and the toolbar. |
| 2. Images | Also `img/` with a copy of each standard image, and `img/optional/` with the images that Volt also draws in more places once a theme gives them. |
| 3. Free CSS | Also `theme.css` with a first rule. |
| 4. Code | The files of level 3 in `public/`, and `src/index.tsx`, the code of the theme, with the list of the parts it can replace. |

A fresh project looks like the standard look of Volt. Change what you need and remove the rest: each value and image that you remove keeps its standard value, also in later Volt versions. To make the theme smaller, remove the images that you do not change.

The [contract page](contract.md) lists each value with the place where it shows, grouped by area. Start with the shared colours. [Development mode](development-mode.md) shows each change at once.

## 2. The four levels

A theme uses as many levels as it needs. The first three need no code.

| Level | In `theme.json` | What it changes |
|---|---|---|
| 1. Values | `values` | Colours and other values that have a name. Volt sets them on the page root. Plugin values, such as `--battlepass-gold`, also go here. |
| 2. Images | `images` | The window frame, the close button, tabs, buttons, form fields, scroll bars and toolbar icons. |
| 3. Free CSS | `styles` | Anything CSS can change. Select the public part names and window names, not the classes of Volt. |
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
    "values": {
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
- **Values.** A value changes the parts of Volt that read it. Some values are read only by a few windows, so a change shows only there. `--volt-card-radius` rounds only windows with the plain title bar; a window with the image frame takes its corners from the image `window.frame`. A colour that has no name is changed with free CSS. `values` was called `tokens` before; Volt still reads `tokens`, with a warning.
- **Images.** PNG, GIF, JPEG, WebP and SVG work. An image with the size of the standard image needs only its file; the standard file in `img/` shows the size. A sliced image of another size also gives its border sizes: `{ "file": "img/frame.png", "slice": [33, 10, 10, 10] }`. The contract page lists which images are sliced.
- **Optional images.** `window.close`, `window.frame`, `window.frame.base`, `window.header` and four scroll bar images are drawn in more places once a theme gives them, for example on windows that Volt draws without an image. So a new theme has them in `img/optional/` and not in `theme.json`. Add one to `images` to use it.
- `theme.json` names a schema, so an editor checks the names: `"$schema": "./node_modules/volt-plugin-sdk/contract/theme.schema.json"`. `volt-plugin check` checks the names and the files too, and says "did you mean" for a typo.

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

/* One window by its name: the header of the navigator only. */
[data-volt-window="navigator"] [data-volt-part="window-header"] {
    letter-spacing: 1px;
}
```

- Select the public part names, such as `[data-volt-part="window-header"]`. The classes of Volt can change in any update. The [contract](contract.md) lists all part names.
- Each window has its name in `data-volt-window`, such as `navigator`, `catalog` or `inventory`, so a rule can style one window. A plugin window has its window id, such as `battlepass.main`. The contract lists all window names.
- Each part of a plugin has `data-volt-plugin="<id>"`, so a theme can restyle one plugin.
- A rule of Volt that has `!important` wins over every theme rule outside a layer. To win over it, write your rule with `!important` inside `@layer volt-theme-force { ... }`.

### A dark mode

A theme can have a light look and a dark look. Add `"darkMode": true` to `theme.json` (contract 1.2 or newer). The settings window then shows the switch "Dark mode" while your theme runs. When a player turns it on, Volt sets `data-volt-color-scheme="dark"` on `<html>`. Volt sets it before your CSS loads, so the page never shows the light look first. Write the dark look in your CSS under the selector `html[data-volt-color-scheme="dark"]`.

- The switch is kept in the browser, per device, like the theme pick. It holds for every theme with a dark mode.
- With a theme without `darkMode`, or with the standard look, the switch is hidden and the attribute is never set.
- Values from `values` of `theme.json` are set on the page root as inline style. To change one in the dark look, write it with `!important`, for example `--habbo-text: #e6e9f2 !important;`.

## 4. Code: replace a part

The code of a theme replaces parts of the interface. Each part has an id, such as `core.toolbar`, `core.purse`, `core.infostand` or `core.root` for the whole interface. `src/index.tsx` of a new project lists all ids, and the [contract](contract.md) says what each one holds.

<!-- sample: docs/plugins/samples/sunset/src/index.tsx -->
```tsx
import { defineTheme, VoltPart } from 'volt-plugin-sdk';
import { SunsetPurse } from './SunsetPurse';
import { SunsetToolbar } from './SunsetToolbar';
import './style.css';

export default defineTheme({
    activate(theme) {
        theme.parts.replace('core.toolbar', (props) => <SunsetToolbar {...props} links={theme.links} />);
        theme.parts.replace('core.purse', () => <SunsetPurse state={theme.state} links={theme.links} />);
        // #region wrap
        theme.parts.replace('core.infostand', (props) => (
            <div className="rounded-lg border-2 border-orange-400">
                <VoltPart id="core.infostand" {...props} />
            </div>
        ));
        // #endregion wrap
    }
});
```

The theme API (`theme`) has:

- `theme.parts.replace(id, component)` draws your component in the place of a part.
- `theme.state` is the same read-only state as `volt.state` of a plugin: the player, the room, the currencies, the inventory and the config values. `theme.gameData` gives names and pictures, and `theme.links.open(link)` opens a link of Volt (see the [list of links](extension-points.md#links-voltlinks)).
- `theme.asset(path)` gives the address of a file in the theme folder, and `theme.choices` the theme pick.

A theme has no toolbar buttons, windows, menus, messages or storage of its own. For those, make a plugin.

The purse of the theme shows credits and diamonds only. It replaces `core.purse`, so the quests, offers and notices below the purse stay those of Volt:

<!-- sample: docs/plugins/samples/sunset/src/SunsetPurse.tsx -->
```tsx
import type { ThemeLinks, VoltThemeApi } from 'volt-plugin-sdk';

/** A purse with credits and diamonds only. The rest of the right side stays Volt's, because the theme replaces only `core.purse`. */
export const SunsetPurse = ({ state, links }: { state: VoltThemeApi['state']; links: ThemeLinks }) => {
    const { credits, points } = state.currencies.use();

    return (
        <button type="button" className="pointer-events-auto rounded-md bg-orange-900 px-3 py-1 text-xs font-bold text-white" onClick={() => links.open('catalog/open')}>
            {`${credits} credits, ${points[5] ?? 0} diamonds`}
        </button>
    );
};
```

The toolbar of the theme:

<!-- sample: docs/plugins/samples/sunset/src/SunsetToolbar.tsx -->
```tsx
import { useState } from 'react';
import { type PartProps, Place, type ThemeLinks, ThemePicker } from 'volt-plugin-sdk';
import { VisitDesktop } from 'volt-plugin-sdk/volt';

const buttonClass = 'rounded-md bg-orange-600 px-3 py-1 text-xs font-bold text-white hover:bg-orange-500';

/** The toolbar of the sunset theme. It says where the chat field and the friend bar go, and offers the theme pick. */
export const SunsetToolbar = ({ isInRoom, links }: PartProps['core.toolbar'] & { links: ThemeLinks }) => {
    const [isPickerOpen, setPickerOpen] = useState(false);

    return (
        <div className="absolute right-0 bottom-0 left-0 z-[70] flex h-12 items-center gap-2 bg-gradient-to-r from-orange-900 to-rose-800 px-3">
            <button type="button" className={buttonClass} onClick={() => (isInRoom ? VisitDesktop() : links.open('navigator/goto/home'))}>
                {isInRoom ? 'Hotel' : 'Home'}
            </button>
            <button type="button" className={buttonClass} onClick={() => links.open('navigator/toggle')}>
                Rooms
            </button>
            <button type="button" className={buttonClass} onClick={() => links.open('catalog/toggle/normal')}>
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

- To wrap a part instead of replacing it, draw `<VoltPart id="..." {...props} />` inside your part of the same id. Inside its own replacement, `VoltPart` draws the part of Volt. The sunset theme puts a frame around the info stand this way.
- `VisitDesktop` comes from open access: `volt-plugin-sdk/volt` has the hooks, helpers, stores and components of Volt, and `volt-plugin-sdk/renderer` has the Renderer. Open access can change in a Volt update, so use it only where the theme API has nothing, and check your theme after each update.
- `Place` marks where Volt draws a part that belongs in this part: here the chat field and the friend bar. Without it, Volt draws them at their standard place.
- Each part gets the props of `PartProps` in the SDK. `core.toolbar` and `core.root` get `isInRoom`, which is false while the hotel view shows. `core.infostand` gets `subject`, who or what it shows, and `close`. The other parts get no props.
- `VoltPart` draws a part of Volt where your part wants it, for example `<VoltPart id="core.inventory" />` in a theme that replaces `core.root`.
- Volt keeps the work of each part, such as packets and links, outside the part. So a replaced part only draws.
- A window part, such as `core.navigator` or `core.user-settings`, draws only while its window is open. It reads that from the store of Volt through open access, as the part of Volt does. The best start is a copy of the component of Volt: point its imports at `volt-plugin-sdk/volt` and copy its images into the theme. The example theme `lagoon` in the Volt repository replaces `core.user-settings` in this way.
- The toolbar of Volt also draws the toolbar buttons of plugins, and the purse of Volt draws the plugin parts of the place `purse`. A theme toolbar or purse does not draw them, because there is no named place for them yet. A theme that replaces them should tell the owner which plugins lose a button or a part.

When a replaced part throws an error while it draws, or is not drawn after 3 seconds, Volt draws its own part in that place for the rest of the session. When the code of the theme fails, Volt takes back the whole theme. See [Limits and failures](limits.md).

## 5. The pick in a theme with its own settings

The settings window of Volt has the option "Theme". A theme that replaces the settings window (`core.user-settings`) or the root (`core.root`) should offer the pick itself. The sunset toolbar above does it with the part `ThemePicker`. For your own look, use `theme.choices` of the theme API: `theme.choices.use()` is a React hook that gives the options, the current pick, a notice and the dark mode, and `theme.choices.pick(id)` picks a theme or `standard`. `ThemePicker` also shows the switch "Dark mode" when the running theme has one. In your own look, show a switch when `hasDarkMode` is true, and call `theme.choices.pickDarkMode(on)`.

When a theme does not offer the pick, a player can still go back: open the hotel with `?safe=1` at the end of the address. Volt then starts without plugins and with the standard look. In the settings, the player picks "Standard" or another theme. The pick shows at the next normal start.

## 6. Build

```sh
npm run build
```

The build first runs `volt-plugin check`, which checks the names and files of `theme.json` and warns about classes of Volt in the theme CSS. Then it writes the theme into `dist/`: `theme.json` with the entry file, the code `index-<hash>.js`, the Tailwind classes `style-<hash>.css`, and the files of `public/`. The build adds the Tailwind file at the end of `styles`. The name of your own CSS file is free. The Tailwind classes of a theme go into the same CSS layers as the Tailwind classes of Volt, so a component copied from Volt looks the same in the theme.

## 7. Offer the theme to the players

1. Copy the files of `dist/` into the folder `themes/sunset/` of Volt. A theme without code has no `dist/`: copy `theme.json`, `img/` and `theme.css`.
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
