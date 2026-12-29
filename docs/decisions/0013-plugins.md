# Plugins share the client's Solid and talk to a new API

Accepted on 29 December 2026.

The plugin API starts again at version 2.0. Plugins for Volt's React API do not load. The official plugins are rewritten in `plugins`, and their server parts stay as they are.

## How a plugin gets into the hotel

`pnpm build:plugins <folder>` builds every plugin in `plugins`. `pluginUrls` in `hotel-settings.json` lists the folders that the client loads. Without a plugin the client does not download the plugin host.

A plugin has a `plugin.json` with its id, version, API version and texts. The builder adds the file names, so one request gives the client everything it needs to load the rest at once.

A plugin with a server part keeps a copy of the `messages.json` that the server build writes. `pnpm generate:messages` turns it into types, guards and functions. A message of another shape never reaches the plugin.

## One Solid for everyone

An import map points `solid-js`, `@solidjs/web` and `@volt/plugin-api` to modules of the client. A plugin with its own copy of Solid would be larger, and its signals would not work in the client's components.

The client shares a chosen list of Solid's functions. The list costs about 3 KB in the first room, and sharing everything costs 36 KB. The builder refuses a plugin that uses a function outside the list.

## Boundaries

- `interface` owns the lists that plugins add to: panels, buttons, chat commands, questions and parts. It does not know what a plugin is.
- `plugin-api` holds the public types, the guards and a few interface parts. It may import `interface` and `world`, because plugins get the same types as the client.
- `plugin-host` loads, starts and stops plugins and carries their messages.
- A package in `plugins` may import only `plugin-api`.

## Parts in the room

A `room` part lies above the room and below the rest of the interface. A plugin that must catch every click in the room, such as the fishing fight, places a full-size part there. The chat bar and the panels keep working.

An avatar part stays above the head of one player. The room canvas tells it the new place after a draw, and only when the place changed. A plugin adds the part when it has something to show and removes it after, so nothing runs for the other avatars.

## When a plugin fails

The host catches errors in handlers, components and messages, and reports them to the server part. After three errors it stops the plugin and removes everything the plugin added. A question that the hotel does not answer within five seconds gives `undefined`, and that is not an error.

This protects the hotel against mistakes. It does not protect against a hostile plugin, because a plugin runs with the same rights as the client.

## Client files moved

The build now writes to `client`. It wrote to `assets` before, which is also where hotels serve the art.

## Lint exceptions

The command list is a `listbox` with `option` elements, because a native list cannot show descriptions or keep the focus in the chat bar. `prefer-tag-over-role` is off for its components.

HabboRetros receives votes from another tab over a `BroadcastChannel`, whose `postMessage` takes no target origin. `require-post-message-target-origin` is off for the file that does this.

Generated messages keep the names of the server part, so the naming rules and the line limit are off for them.

## The build bar picks from the client's warehouse

The old build bar had its own list of Builders Club furniture. The new one asks the client to open the Warehouse, where the button then says "Choose". The player gets previews and the page tree, and the plugin holds no catalogue code. Dragging furniture from the Warehouse to a slot is gone.
