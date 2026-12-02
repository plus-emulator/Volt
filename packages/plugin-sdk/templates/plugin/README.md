# __NAME__

A plugin for the Volt web client.

- `npm run build` checks the types and builds the plugin into `dist/`. Copy the files of `dist/` into the folder `plugins/__ID__/` of Volt, and add `"__ID__"` to `plugins.enabled` in `ui-config.json`.
- `npm run dev` builds the plugin again on each change and serves it to a test hotel in development mode.
