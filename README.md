# Volt Next

A browser client for [PlusEMU](https://github.com/plus-emulator/PlusEMU) hotels, written from scratch in TypeScript with Solid 2 and its own WebGL2 room renderer. Players can walk, chat, decorate, shop, trade, and manage rooms, groups, pets and bots. They earn achievements, finish quests and claim rewards. Hotels add features with plugins.

## Start

You need Node 26.15.1 or later and pnpm 12.

```sh
pnpm install
pnpm dev
```

The hotel's addresses, and the recycler's price and size, which no packet carries, are in `apps/hotel/public/hotel-settings.json`. `pnpm convert:assets <folder>` turns art into the client's own format, `pnpm pack:bubbles <chat bundle> <folder>` packs the chat bubbles, `pnpm pack:skin <window manager bundle> <folder>` packs the Habbo look of the interface, `pnpm pack:photo-effects <ui settings> <hotel texts> <folder>` packs the effects of the camera, `pnpm pack:habbicons <habbicon folder> <hotel texts> <folder>` packs the habbicons, and `pnpm build:plugins <folder>` builds the plugins.

The hotel view shows four pictures from the folder `reception` in `imageUrl`: `sky.png` fills the width and is repeated sideways, `left.png` and `right.png` stand in the bottom corners, and `logo.png` hangs from the top. The player's avatar stands 118 pixels from the left and 34 pixels from the bottom of `left.png`. Replace a picture to change the reception. Without the pictures the client draws a plain night sky. The news on the hotel view comes from the table `server_landing`, with pictures in `imageUrl`.

`pnpm check` runs every rule and a production build. `pnpm format` fixes the layout of the code.

## Where things are

- `apps/hotel` starts the client.
- `packages/interface` holds the Solid panels, one folder per feature.
- `packages/scene` and `packages/webgl` decide what a room shows and draw it.
- `plugins` holds the official plugins, and `packages/plugin-api` is what a plugin may use.
- `tools/code-rules` holds the rules that ordinary linters do not have.
- `docs/decisions` explains choices that code cannot.

Read [AGENTS.md](AGENTS.md) before you change code. The licence is [GPL-3.0](LICENSE).
