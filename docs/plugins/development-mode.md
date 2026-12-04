# Development mode

In development mode, Volt loads one plugin or one theme from your own computer, and starts it again after each change. You see the change in the running hotel without a new login and without loading the page again.

Development mode is off unless the owner of a test hotel sets it in `ui-config.json`. It is never set through the address of the page. Use it only on a test hotel.

## Start it

1. In the folder of your plugin or theme project, run:

```sh
npm run dev
```

The command builds the project, builds it again after each change, and serves the build on `http://127.0.0.1:5590/`. Another port: `npm run dev -- --port 5600`.

A theme of level 1, 2 or 3 has no build. The command serves the folder of the theme as it is, and each saved file counts as a new build. A theme that was made with an older SDK has no `dev` script: run `npx volt-plugin dev` instead.

2. Set the address in `ui-config.json` of the test hotel:

<!-- sample: docs/plugins/samples/config/ui-config-dev.json -->
```json
{
    "plugins.dev": "http://127.0.0.1:5590/"
}
```

3. Open the test hotel in a browser on the same computer.

## What Volt does

- Volt asks the development server which plugin or theme it serves. Then it loads that one from the server instead of from its own folders.
  - A plugin is added to `plugins.enabled`, or takes the place of the plugin with the same id.
  - A theme takes the place of the theme of the player.
- Volt asks the server for a new build every second. After a new build:
  - Volt stops the plugin and starts the new build. A client part with a [server part](messages.md) gets the last message of each name again, because the server part sends its first data only once.
  - Volt takes the theme back and applies the new build, also its code.
- A build that fails does not reach Volt. The command shows the error, and Volt keeps the last build.
- When the server does not answer at the start, Volt starts as usual without it.
- Only an address on the computer of the player works: `localhost`, `127.0.0.1` or `[::1]`. So a hotel cannot load code from somewhere else this way.
- In safe mode (`?safe=1`), development mode is off.

## When you are done

Remove `plugins.dev` from `ui-config.json`. Then build a project with code with `npm run build`, and install the plugin or theme as in [Your first plugin](first-plugin.md) or [Your first theme](first-theme.md).
