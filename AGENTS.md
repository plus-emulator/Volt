# Working in this repository

Run `pnpm check` before you hand over a change. It must pass without exceptions: there is no way to suppress a rule in code.

## Code

- Write no comments. Rename or split code until it explains itself. Record a reason that code cannot express in `docs/decisions`.
- Name things with the words in [docs/glossary.md](docs/glossary.md). Add a hotel term there before you use a new one.
- Start boolean names with `is`, `has` or `can`. The linter sees only booleans that are visible in the syntax, so check inferred ones yourself.
- Write no tests, and add no test libraries. Compare the feature with Volt side by side in a running hotel.
- Use Volt and Volt-Renderer as a reference for behaviour. Do not copy their code.
- Validate unknown input with a type guard. Type assertions are not allowed.

## Solid

- A component function runs once. Read `props.name` where you use it, and never destructure props.
- Derive values with a function or a memo. Do not copy one signal into another.
- Put each component in its own folder with its CSS Module.

## Packages

`tools/code-rules/source/package-boundaries.ts` lists every planned package, what it may import and whether it may use browser types. Create a package when its first code exists. Changing a boundary needs a decision record.

- `protocol` holds generated codecs. Never edit them by hand.
- `session` owns the socket and login.
- `world` is the only writer of room state.
- `scene` turns room state into sorted sprites and finds what the pointer hits.
- `webgl` draws the sorted sprites.
- `snowstorm` works out each step of a SnowStorm match in whole numbers.
- `assets` loads, decodes and caches files.
- `sound` plays songs, samples and hotel sounds.
- `interface` reads snapshots and sends commands. It never sees packets or sprites.
- `plugin-api` is the public contract for plugins and themes.
- `plugin-host` loads, runs and stops plugins.
- Each folder in `plugins` holds one plugin, which may import only `plugin-api`. `pnpm generate:messages` writes its message code.

## Performance

- Draw only when something visible changed.
- Load a panel when the player opens it. When a new lazy chunk is needed for the first room, add it to `apps/hotel/download-budget.json`.
- Raise a budget only with a decision record.
