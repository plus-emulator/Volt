# __NAME__

A plugin for the Volt web client.

- `src/index.tsx` wires the plugin: state, toolbar button and window. `src/clicks.ts` works out what the window shows. `src/ClicksWindow.tsx` draws it.
- `src/style.css` takes colours only from theme values. `plugin.json` declares the value `--__ID__-count`, so a theme can set it.
- `npm run build` runs `volt-plugin check`, checks the types and builds the plugin into `dist/`. `npm run smoke` loads the build with a stand-in `volt` object and lists what it adds.
- Copy the files of `dist/` into the folder `plugins/__ID__/` of Volt, and add `"__ID__"` to `plugins.enabled` in `ui-config.json`.
- `npm run dev` builds the plugin again on each change and serves it to a test hotel in development mode.
