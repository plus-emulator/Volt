# Working in this repository

Volt 2 is a browser client for PlusEMU hotels: a Solid interface over our own WebGL room renderer. It replaces Volt, and must beat it on code quality first, then on speed, memory and download size.

## Commands

- `pnpm check` runs every gate and takes about a minute. It must pass before you hand over a change. There is no way to suppress a rule in code.
- `pnpm generate:protocol` after you edit `packages/protocol/packet-schema.json`, and `pnpm generate:messages` after you edit a plugin's messages. Never edit generated files by hand.
- `pnpm dev` serves the client. [docs/hotel-setup.md](docs/hotel-setup.md) says how to give it a hotel and how the `pack:*` commands turn a hotel's art into our own format.
- Art belongs to each hotel. Never add Habbo art, or anything made from it, to the repository.

## References

- PlusEMU is the truth for packet names, numbers, fields and limits. When its source and a running emulator differ, trust what arrives.
- The official Habbo clients, the AIR client and the HTML5 client, are the truth for how the client looks and behaves. Each window follows its official layout file and art to the pixel: frame style, sizes, positions, colours, fonts and words. What a control does follows the official client's script. Read both; never guess.
- Before you say that the official client lacks a window or a feature, search every official bundle and the script for it, and say what you searched. Only a decision record may name a difference, such as the phone layout or a feature that only PlusEMU has.
- Volt and Volt-Renderer are a reference only. They show how a feature works against PlusEMU where the official client has none. Never take a look or a behaviour from Volt where the official client has it.
- Learn from a reference, then design a smaller solution. Do not copy code from any of them.

## Code

- Write no comments. Rename or split code until it explains itself. Record a reason that code cannot express in `docs/decisions`.
- Name things with the words in [docs/glossary.md](docs/glossary.md). Add a hotel term there before you use a new one. One thing has one name everywhere.
- Start boolean names with `is`, `has` or `can`. The linter sees only booleans that are visible in the syntax, so check inferred ones yourself.
- Write no tests, and add no test libraries or other dependencies. Prove a change in a running hotel next to Volt; the skill `checking-in-the-hotel` says how.
- Validate unknown input with a type guard. Type assertions are not allowed.
- A window shows the hotel's words: read each by its official key with `useWindowTexts`, and add the key to its window's list in `packages/interface/source/window-text-keys`. Write no sentence of a hotel's texts into code, also not as a fallback. Our own words are only for what the official client has no key for.
- Values from packets, plugins, links and hotel settings are unknown input. Check each against an allow-list or a pattern where it enters, before it can reach an address, `url()`, `href`, `src`, a style, a size or a loop count. Never build markup from text.
- When a file or function reaches a lint limit, a concept is missing: split by responsibility. Never fit a limit by joining lines, shortening names or moving a few lines to a new file.
- Look for a part that already does the job before you write one, and extend it when it nearly fits. Add no setting, wrapper or helper that has one caller.
- Every map, set and list that lives longer than one room visit has a size limit or a named moment when it is cleared.

## Solid

- A component function runs once. Read `props.name` where you use it. Destructure only the bundles that never change, which `no-destructured-props.ts` lists.
- Derive values with a function or a memo. Do not copy one signal into another.
- A value that a memo or a `followSource` read returns keeps its identity while its content is the same. A new object per announcement rebuilds every reader.
- Rows built from packets are keyed by id. A list that can pass 50 rows is virtual.
- Read sizes and positions from an observer. Never read layout in code that runs per frame, per pointer move or per packet.
- A lazy panel loads through `LoadedPanel`, with its condition in `when`, so one panel's loading never holds another part of the interface.
- A window's components share its folder and may share its CSS Module. A part that two windows use gets its own folder.
- A text size or radius that equals a token is written as that token, and `pnpm check` refuses the number. A colour that means the same in several windows is a token too. A colour of one window, and a size that equals no token, stay in the stylesheet of their window.
- A window's colour that must change with a theme, such as text or the sheet behind it, is written as `var(--themed-<role>, <official colour>)`. Use a role that `themes/shared/public/shapes.css` or both official themes set. No file of the client sets a role. A shared part that a theme must reshape gets a `data-part` name, and a theme never selects a class.
- Tokens that the first room shows are in `design-tokens.css`, all others in `window-foundation.css`. A lazy part that reads the second file, or scrolls, imports it.
- A component works with a mouse at 1280×720 and with touch at 390×844, where a control is at least 44 px.

## Room engine

- Draw only when something visible changed. An idle room runs no script.
- The work of one update must not grow with the room. Keep what did not change: no array, map, key string or sprite object is rebuilt for furniture or avatars that stayed the same, and a sprite that stayed the same keeps its object.
- Pointer moves, scene updates and frames allocate nothing that grows with the room.
- `pnpm benchmark` (`tools/benchmark`) is the judge. A change to `scene`, `webgl`, `world` or `assets` reports its six scenes before and after, and a slower scene blocks the change.

## Packages

`tools/code-rules/source/package-boundaries.ts` lists every planned package, what it may import and whether it may use browser types. Create a package when its first code exists. Changing a boundary needs a decision record.

Inside the app, `tools/code-rules/source/app-folders.ts` lists which folders of `apps/hotel/source` each folder may import.

- `protocol` holds generated codecs.
- `session` owns the socket and login.
- `world` is the only writer of room state. It holds what the hotel knows, never what the interface shows, such as which window is open.
- `scene` turns room state into sorted sprites and finds what the pointer hits.
- `webgl` draws the sorted sprites.
- `snowstorm` works out each step of a SnowStorm match in whole numbers.
- `assets` loads, decodes and caches files.
- `sound` plays songs, samples and hotel sounds.
- `interface` reads snapshots and sends commands. It never sees packets or sprites.
- `plugin-api` is the public contract for plugins and themes.
- `plugin-host` loads, runs and stops plugins and the code of themes.
- Each folder in `plugins` holds one plugin and each folder in `themes` one theme. Both may import only `solid-js`, `@solidjs/web` and `@volt/plugin-api`.

## Download size

- Load a panel, and its art, when the player opens it. When a new lazy chunk is needed for the first room, add it to `apps/hotel/download-budget.json`.
- Raise a budget only with a decision record.

## Evidence

- A speed or size claim needs numbers from before and after, taken in the same session, with a gain larger than the spread between two runs of the same build.
- A fault is reproduced before it is fixed. A report says what was seen to work, and names what was not checked.
- Decision records are `docs/decisions/<number>-<subject>.md`: what was decided and why, in plain short sentences, one decision each.

## Commits

- A commit message is `type(scope): subject`, as the dstack skill `git-conventions` says. The `commit-msg` hook in `.agents/hooks` refuses any other message and removes tool trailers.
- The scope is the feature a player sees, such as `shop`, `wired` or `friends`. Otherwise it is the package, tool or plugin that holds most of the change.
- A new look is `feat`, or `fix` when the old look was a fault. `style` means a change of code formatting only.
- `.agents/resume` installs dstack in every orb. Run `.agents/setup` once in a clone: it switches the hook on for the clone and all its worktrees. Where you may not change the configuration of the clone, commit with `git -c core.hooksPath=.agents/hooks commit`.

## Skills

- `checking-in-the-hotel`: run a change in a hotel, compare it with Volt, measure it.
- `reviewing-volt-code`: review a change or an area before it is merged.
- `running-worker-rounds`: split work over parallel workers and merge their branches.
