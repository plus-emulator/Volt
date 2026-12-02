# volt-plugin-sdk

The SDK for plugins and themes of the Volt web client: the types of the stable plugin API, the interface parts, the stand-in files for React and for open access, the contract lists, the build settings and the templates.

The version has three numbers. The first two are the plugin API. The third one is the Volt version the SDK was made from: 1.2.30501 is plugin API 1.2 from Volt 3.5.1.

## Commands

- `volt-plugin create plugin <id>` makes a plugin project.
- `volt-plugin create theme <id>` makes a theme project with every name of the contract and its standard value.
- `volt-plugin dev` builds the project in its folder again after each change and serves it to a test hotel in development mode.

`--sdk <file.tgz>` makes the project use a packed SDK file instead of the npm package.

## Imports

- `volt-plugin-sdk`: the stable API (`definePlugin`, `defineTheme`) and the interface parts.
- `volt-plugin-sdk/volt` and `volt-plugin-sdk/renderer`: open access to the shared code of Volt and to the Renderer.
- `volt-plugin-sdk/vite`: `definePluginConfig` and `defineThemeConfig` for `vite.config.mjs`.
- `volt-plugin-sdk/contract/*`: the contract lists and the schema of `theme.json`.

The pages for authors are in `docs/plugins` of the Volt repository.
