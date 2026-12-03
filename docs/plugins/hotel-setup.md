# Set up a hotel

This page is for the owner. It shows where plugins and themes go, and the settings in `ui-config.json`.

## Folders

```text
plugins/
  clock/
    plugin.json
    index-3f9a1c.js
    texts/en.json
themes/
  sunset/
    theme.json
    sunset.css
    img/window.close.png
```

- The folder name is the id. The files are the `dist/` folder of the build.
- Both folders are in the Volt folder of the hotel. The installer keeps them on an update, and a Volt release never writes into them.
- A web server cannot tell Volt which folders exist, so `ui-config.json` names them.

## Settings in ui-config.json

These keys are top-level keys of `ui-config.json`, next to the other settings of the hotel.

| Key | Value | Standard |
|---|---|---|
| `plugins.enabled` | The ids of the plugins that run. To switch a plugin off, remove its id. | `[]`: no plugins |
| `theme.active` | The theme of a player who did not pick one. Empty means the standard look of Volt, or the first theme of `theme.choices` when `theme.standard` is `false`. | `""` |
| `theme.standard` | `false` takes the standard look out of the settings, so players pick only from the themes. Volt still shows the standard look when a theme fails and in safe mode. | `true` |
| `theme.choices` | The ids of the themes a player can pick in the settings. Empty means no choice: the settings have no theme option, and every player gets `theme.active`. | `[]` |
| `plugins.dev` | The address of a development server on the computer of the author. Only for a test hotel. See [Development mode](development-mode.md). | not set |

A hotel that sets none of these keys starts with no plugins and the standard look, as Volt without plugin support.

## The theme of a player

- The settings window of Volt has the option "Theme" when `theme.choices` is not empty. It lists "Standard" (unless `theme.standard` is `false`) and each theme with the name from its `theme.json`. With only one look to pick, the settings have no theme option.
- A pick applies at once. Volt keeps it in the browser, per device, so it knows the theme before the login. A player on a new device starts with `theme.active`.
- Only the themes of `theme.choices` and `theme.active` can run. When you remove a theme from `theme.choices`, the players who picked it get `theme.active` again.
- A theme that fails is taken back on that device. The player sees the standard look and a notice in the settings, and can pick another theme.
- A player who cannot reach the settings, for example because a theme draws the whole interface without them, opens the hotel with `?safe=1` at the end of the address. Volt then starts without plugins and with the standard look, and the player can pick another theme.

## Plugins with a server part

A plugin with a server part has a DLL for the emulator too. Copy it into the folder `plugins` of the emulator. Both parts must have the same `messages` number. See [Messages with a server part](messages.md).

## The plugin status window

Staff open the plugin status window with the chat command `:clientplugins` in a room, or from the notice that Volt shows when something fails. It lists the theme and each plugin: the version, the state, the load time, the size and the last errors. For the theme it also shows where it comes from: the default of the hotel, the pick of the player, or development mode. "Copy report" copies it all as text.
