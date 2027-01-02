# Plugins share the client's Solid and talk to a new API

Accepted on 29 December 2026.

The plugin API starts again at version 2.0. Plugins for Volt's React API do not load. The official plugins are rewritten in `plugins`, and their server parts stay as they are.

## How a plugin gets into the hotel

`pnpm build:plugins <folder>` builds every plugin in `plugins`. `hotel-settings.json` names the plugins that the client loads ([decision 0208](0208-installed-plugins-and-themes.md)). Without a plugin, and without a theme that holds code, the client does not download the plugin host.

A plugin has a `plugin.json` with its id, version, API version and texts. The builder adds the file names, so one request gives the client everything it needs to load the rest at once. `plugin-api` holds the format of this file and the API version, and the builder refuses what the client would refuse.

A plugin with a server part keeps a copy of the `messages.json` that the server build writes. `pnpm generate:messages` turns it into types, guards and functions. A message of another shape never reaches the plugin.

## One Solid for everyone

An import map points `solid-js`, `@solidjs/web` and `@volt/plugin-api` to modules of the client. A plugin with its own copy of Solid would be larger, and its signals would not work in the client's components.

The client shares a chosen list of Solid's functions. The list costs about 3 KB in the first room, and sharing everything costs 36 KB. The builder refuses a plugin that uses a function outside the list.

## Boundaries

- `interface` owns the lists that plugins add to: panels, buttons, chat commands, questions and parts. It does not know what a plugin is.
- `plugin-api` holds the public types, the guards and a few interface parts. It may import `interface` and `world`. Avatars, furniture, rooms, players and friends reach a plugin as the client's own objects, but `plugin-api` names the few fields that a plugin may read. The client can change every other field.
- `plugin-host` loads, starts and stops plugins and carries their messages.
- A package in `plugins` may import only `plugin-api`.

## When the API version changes

Raise the API version when a plugin that is already built could stop working: a promised field, a function of `PluginApi`, a shared part or a shared function of Solid is renamed or removed, or it means something else. An addition keeps the version. A rename in `world` or `interface` that no longer compiles in `plugin-api` is the sign that a promised field changes.

## Parts in the room

A `room` part lies above the room and below the rest of the interface. A plugin that must catch every click in the room, such as the fishing fight, places a full-size part there. The chat bar and the panels keep working.

An avatar part stays above the head of one player. The room canvas tells it the new place after a draw, and only when the place changed. A plugin adds the part when it has something to show and removes it after, so nothing runs for the other avatars.

## When a plugin fails

The host catches errors in handlers, components, effects and messages, and reports them to the server part. After three errors it stops the plugin and removes everything the plugin added, also what the plugin still adds afterwards. A question that the hotel does not answer within five seconds gives `undefined`, and that is not an error.

Two errors stop a plugin at once: one in `activate`, and one in an effect that `activate` created. Solid stops the whole client when an effect outside every error boundary throws, so each plugin runs inside a boundary of its own. An effect that a plugin creates after an `await` has no owner and would escape it. JSX that reads a signal is such an effect too. The shared `createEffect`, `effect` and `insert` refuse it.

A part that waits for data has its own loading boundary. Without one it kept the furniture card or the whole room interface from appearing.

The host cannot interrupt a slow handler. It counts an error when the handlers of one plugin take more than one second within about two seconds.

This protects the hotel against mistakes. It does not protect against a hostile plugin, because a plugin runs with the same rights as the client. The host also cannot see what a plugin does behind its back:

- An endless loop freezes the page.
- Listeners and timers that a plugin adds to the page itself go on after it stops, unless it passes `stopSignal`. Their errors reach the console and are not counted.
- A stylesheet applies to the whole page and stays until the page reloads.

## Client files moved

The build now writes to `client`. It wrote to `assets` before, which is also where hotels serve the art.

## Lint exceptions

The command list is a `listbox` with `option` elements, because a native list cannot show descriptions or keep the focus in the chat bar. `prefer-tag-over-role` is off for its components.

HabboRetros receives votes from another tab over a `BroadcastChannel`, whose `postMessage` takes no target origin. `require-post-message-target-origin` is off for the file that does this.

Generated messages keep the names of the server part, so the naming rules and the line limit are off for them.

## The build bar has its own furniture picker

An empty slot opens a small picker above the bar, as in the first Volt: a search, a list of pages and a grid. For a while the bar opened the Warehouse window instead, which covered the room the player builds in and looked unlike the bar.

The plugin still holds no catalogue code. The client gives it the pages, the furniture of one page and the names of all offers. A page that the picker loads also opens in the Warehouse window, because both read the same stock. `warehouse.choose` stays for plugins that want the whole window. Dragging furniture from the Warehouse to a slot is gone.
