# Quick reference

The most used commands, names and calls on one page. Each line links to the page with the details.

## Which kind to make

| You want | Make | Command |
|---|---|---|
| Other colours, images or CSS | a theme of level 1, 2 or 3, without code | `npx --yes --package=<SDK file> volt-plugin create theme <id> --level 1` (or 2 or 3) |
| Your own toolbar, purse or whole interface | a theme of level 4, with code | `npx --yes --package=<SDK file> volt-plugin create theme <id> --level 4` |
| A window, button, menu entry or chat command in the client only | a client plugin | `npx --yes --package=<SDK file> volt-plugin create plugin <id>` |
| Something the server must decide, store or give | a server plugin, with a client part when it has a window | `dotnet new plus-plugin -n <Name>`, see the emulator docs |

`<SDK file>` is the path to the SDK file, such as `./volt-plugin-sdk-1.3.30501.tgz`. In a project that exists, `npx volt-plugin` uses the SDK of the project.

## Commands of the SDK

| Command | What it does |
|---|---|
| `npm run build` | Runs `volt-plugin check`, the type check and the build into `dist/`. |
| `npx volt-plugin check` | Checks the manifest, the files, the value names, the text keys and the CSS. `--strict` also fails on a warning. A client part with a server part also gets `src/messages.gen.ts`. |
| `npx volt-plugin smoke` | Loads `dist/` with a stand-in `volt`, runs `activate` and lists what it adds. |
| `npm run dev` | Builds on each change and serves it to a test hotel. See [Development mode](development-mode.md). |
| `npx volt-plugin skills install --dir <folder>` | Copies the agent skills of the SDK release. |

## Ids and names

| Thing | Theme | Client plugin | Server plugin |
|---|---|---|---|
| Id | 3 to 24 lower-case letters and digits, a hyphen may join words | 3 to 24 lower-case letters and digits | the same as the client part |
| Reserved ids | `plus`, `admin`, `core`, `volt`, `system` | the same | the same |
| Version field | `contract`, such as `1.1` | `api`, such as `1.3` | `sdk`, such as `1.0` |
| Names it gives | none | `<id>.<word>` for windows, buttons, menu entries, texts and messages; `<id>/<word>` for links; `:<id>-<word>` for chat commands | `<id>.<word>` for messages and permission keys |
| Theme values | sets them in `values` | reads `var(--<id>-<word>, <fallback>)` in its CSS, and may list the value in `values` | none |

The version fields differ, because each one counts another thing: the contract of names, the client API and the server SDK.

## Manifests

A theme (`theme.json`):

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

A client part of a two-part plugin (`plugin.json`). It has no `messages`: the build takes the number from the server part.

<!-- sample: docs/plugins/samples/kudos/plugin.json -->
```json
{
    "id": "kudos",
    "name": "Kudos",
    "version": "1.0.0",
    "authors": ["Your name"],
    "api": "1.3",
    "texts": { "en": "texts/en.json" },
    "values": {
        "--kudos-count": {
            "default": "var(--habbo-select)",
            "description": "The number of kudos the player received."
        }
    }
}
```

## The values to start with

The [contract](contract.md) lists all values by area, with the place where each one shows.

| Value | Where it shows |
|---|---|
| `--habbo-text` | Main text colour in windows. |
| `--habbo-text-muted` | Grey text for hints and second lines. |
| `--habbo-panel` | Light panels inside windows. |
| `--habbo-surface` | Background of plain windows. |
| `--habbo-select` | A selected item, row or tab. |
| `--habbo-blue-header` | Dark blue headers and title bands. |
| `--volt-card-header` | Title bar of a window with the plain title bar. |
| `--volt-card-surface` | Background of a window with the plain title bar. |
| `--volt-card-text` | Text in plugin windows. |
| `--volt-card-radius` | Corners of a window with the plain title bar. |
| `--volt-toolbar-background` | The toolbar at the bottom. |
| `--catalog-standard-border` | Borders of boxes, also in plugin windows. |

## Parts a theme replaces most

| Part | What it holds |
|---|---|
| `core.root` | The whole interface inside the shell. |
| `core.toolbar` | The toolbar at the bottom, with the chat field and the friend bar as named places. |
| `core.right-side` | The purse, the quests, offers, group info, room promotions, mystery box and the notices place. |
| `core.purse` | Only the purse and the plugin parts under it. |
| `core.infostand` | The info stand of the clicked avatar, pet, bot or furni. |
| `core.room` | The room view and its widgets. |
| `core.navigator`, `core.catalog`, `core.inventory`, `core.friends`, `core.user-settings` | Each window. It draws only while the window is open. |

Theme CSS selects one window with `[data-volt-window="<name>"]` and a building block with `[data-volt-part="<name>"]`. The contract lists every name.

## The main calls

| Plugin (`volt`) | Theme (`theme`) |
|---|---|
| `volt.windows.register(id, Component)`, `volt.toolbar.add(...)` | `theme.parts.replace(id, Component)` |
| `volt.menus.add({ menu, ... })`, `volt.screen.add({ place, ... })` | `<VoltPart id="..." />` and `<Place name="..." />` |
| `volt.state.currencies.use()`, `volt.gameData.furni(id)` | `theme.state.currencies.use()`, `theme.gameData.furni(id)` |
| `volt.links.open('catalog/open')` | `theme.links.open('catalog/open')` |
| `volt.messages.on(messages.state, ...)`, `volt.messages.request(messages.give, body)` | none |
| `volt.events.on(...)`, `volt.hooks.on(...)` | none |

See [Extension points](extension-points.md) for every part of `volt`, and [Messages with a server part](messages.md) for a two-part plugin. The limits are on [Limits and failures](limits.md).
