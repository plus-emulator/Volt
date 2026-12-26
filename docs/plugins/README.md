# Plugins and themes for Volt

Volt is the web client of the hotel. You can add to it without a change to its source:

- **A plugin** is code that runs in Volt. It adds windows, toolbar buttons, menu entries, chat commands, settings pages and more.
- **A plugin can have a server part.** The server part is a plugin of the emulator. The two parts talk with named messages.
- **A theme** changes how Volt looks: from a few colours to a whole interface of its own. The hotel lists the themes it offers, and each player picks one in the settings.

Start with [Your first plugin](first-plugin.md) or [Your first theme](first-theme.md). [Quick reference](quick-reference.md) has the commands, manifests and names on one page.

## Pages

1. [Your first plugin](first-plugin.md): make, build and load a plugin.
2. [Your first theme](first-theme.md): colours, images, CSS and code, and the pick of the player.
3. [Extension points](extension-points.md): everything the `volt` object of a plugin can do, with a sample for each part.
4. [Interface parts](interface-parts.md): the parts that plugin windows are built from.
5. [Messages with a server part](messages.md): a plugin with a client part and a server part.
6. [Development mode](development-mode.md): see each change in a running test hotel.
7. [The contract](contract.md): the names a theme can use, with their standard values.
8. [Set up a hotel](hotel-setup.md): the folders and the settings in `ui-config.json`.
9. [Limits and failures](limits.md): what Volt allows, and what happens when a plugin or theme fails.
10. [Quick reference](quick-reference.md): commands, manifests, ids, the most used values, parts and calls on one page.

## Words used on these pages

- **SDK**: the package `volt-plugin-sdk`. It has the types, the interface parts, the build settings, the templates and the command `volt-plugin`.
- **Owner**: the person who runs the hotel and installs plugins and themes.
- **Stable API**: the `volt` object and the interface parts. A plugin for API 1.10 runs on every Volt with API 1.10 or a newer 1.x.
- **Open access**: the inside of Volt and the Renderer, through `volt-plugin-sdk/volt` and `volt-plugin-sdk/renderer`. It can change in any Volt update.
- **Contract**: the names a theme uses: values, images, part names, window names, part ids and named places. See [The contract](contract.md).
- **Theme value**: a CSS variable that a theme sets in `values` of `theme.json`. The contract has the values of Volt. A plugin declares its own in `plugin.json`.

## The SDK and its version

The version of the SDK has three numbers. The first two are the plugin API. The third one is the Volt version that the SDK was made from: 30501 is Volt 3.5.1. So 1.10.30501 is plugin API 1.10 from Volt 3.5.1.

The SDK is on npm as `@atom-retros/volt-plugin-sdk`. A new project installs it under the name `volt-plugin-sdk`, so plugin code imports from `volt-plugin-sdk`. A Volt release publishes a new SDK version when the plugin API or the Volt version changed.

To try changes of the SDK before a release, pack it from the Volt source. Volt-Renderer must be in the folder next to Volt, and both need their packages:

```sh
cd packages/plugin-sdk
npm pack
```

This writes `atom-retros-volt-plugin-sdk-1.10.30501.tgz`. `volt-plugin create ... --sdk <file.tgz>` makes a project that uses this file.

## The code on these pages

Every code sample on these pages comes from a file that a script builds:

- The sample plugins and the sample theme in `docs/plugins/samples`.
- The example plugins and themes in `examples/`. `node examples/build.mjs` builds all of them.

`node scripts/check-plugin-docs.mjs` checks that each sample on a page is the same as its file, and builds the samples. `scripts/check-plugin-sdk.sh` packs the SDK, makes a new plugin and a new theme from the templates in a folder outside the repository, and builds them.
