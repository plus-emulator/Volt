# @atom-retros/volt-plugin-sdk

The SDK for plugins and themes of the Volt web client: the types of the stable plugin API, the interface parts, the stand-in files for React and for open access, the contract lists, the build settings and the templates.

The version has three numbers. The first two are the plugin API. The third one is the Volt version the SDK was made from: 1.10.30501 is plugin API 1.10 from Volt 3.5.1.

## Commands

Start a project with `npx --yes @atom-retros/volt-plugin-sdk create plugin <id>`. The project installs this package under the name `volt-plugin-sdk`.


- `volt-plugin create plugin <id>` makes a plugin project.
- `volt-plugin create theme <id> [--level 1|2|3|4]` makes a theme project: 1 values, 2 images, 3 CSS (the default), 4 code. Levels 1 to 3 need no build.
- `volt-plugin check` checks the project: manifests, files, names, text keys and CSS. It is the first step of `npm run build`, and keeps `src/messages.gen.ts` current for a client part with a server part.
- `volt-plugin smoke` loads the build in `dist/` with a stand-in `volt` object, runs `activate` and lists what it adds.
- `volt-plugin skills install [--dir <folder>]` copies the agent skills of this release side by side.
- `volt-plugin dev` builds the project in its folder again after each change and serves it to a test hotel in development mode.

`--sdk <file.tgz>` makes the project use a packed SDK file instead of the npm package.

## Imports

- `volt-plugin-sdk`: the stable API (`definePlugin`, `defineTheme`) and the interface parts.
- `volt-plugin-sdk/volt` and `volt-plugin-sdk/renderer`: open access to the shared code of Volt and to the Renderer.
- `volt-plugin-sdk/vite`: `definePluginConfig` and `defineThemeConfig` for `vite.config.mjs`. `definePluginConfig({ serverPart })` names the `messages.json` of the server part.
- `volt-plugin-sdk/contract/*`: the contract lists, the id rules and the schemas of `theme.json` and `plugin.json`.

The pages for authors are in `docs/plugins` of the Volt repository.
