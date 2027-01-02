# Volt 2

A browser client for [PlusEMU](https://github.com/plus-emulator/PlusEMU) hotels, written from scratch in TypeScript with Solid 2 and its own WebGL2 room renderer. Players can walk, chat, decorate, shop, trade, and manage rooms, groups, pets and bots. They earn achievements, finish quests and claim rewards. Hotels add features with plugins.

## Start

You need Node 26.15.1 or later and pnpm 12.

```sh
pnpm install
pnpm dev
```

[Set up a hotel](docs/hotel-setup.md) explains the settings, how to convert and pack the art, and how players sign in.

`pnpm check` runs every rule and a production build. `pnpm format` fixes the layout of the code.

## Where things are

- `apps/hotel` starts the client.
- `apps/camera` is the page with which PlusEMU draws photos.
- `packages/interface` holds the Solid panels, one folder per feature.
- `packages/scene` and `packages/webgl` decide what a room shows and draw it.
- `plugins` holds the official plugins, and `packages/plugin-api` is what a plugin may use. [Write a plugin](docs/plugins.md) and [Write a theme](docs/themes.md) show how to make one.
- `tools/code-rules` holds the rules that ordinary linters do not have.
- `docs/decisions` explains choices that code cannot.

Read [AGENTS.md](AGENTS.md) before you change code. The licence is [GPL-3.0](LICENSE).
