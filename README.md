# Volt Next

A browser client for [PlusEMU](https://github.com/plus-emulator/PlusEMU) hotels, written from scratch in TypeScript with Solid 2 and its own WebGL2 room renderer. Today it shows a loading screen; the first playable room comes next.

## Start

You need Node 26.15.1 or later and pnpm 12.

```sh
pnpm install
pnpm dev
```

`pnpm check` runs every rule and a production build. `pnpm format` fixes the layout of the code.

## Where things are

- `apps/hotel` starts the client.
- `packages/interface` holds the Solid windows and panels, one folder per feature.
- `tools/code-rules` holds the rules that ordinary linters do not have.
- `docs/decisions` explains choices that code cannot.

Read [AGENTS.md](AGENTS.md) before you change code. The licence is [GPL-3.0](LICENSE).
