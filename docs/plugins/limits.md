# Limits and failures

A plugin is trusted code. It runs in the page, next to Volt, and can do what the player can do in the page. The owner decides which plugins to trust. Players cannot add plugins: the addresses come only from the config of the hotel.

## Limits

| Limit | Value |
|---|---|
| Time to load the files of a plugin or a theme | 10 seconds. A plugin that is later is skipped. A theme that is later is taken back, and Volt draws its own interface. |
| Time for `activate` of a plugin | 3 seconds. A later `activate` is reported. Volt does not wait for it. |
| Time for a part that a theme replaced to draw | 3 seconds. Then Volt draws its own part there for the session. |
| Time for a hook that answers with a promise | 500 ms. Then the action goes on, and the hook counts as an error. |
| Text of a chat line that a plugin changes | 1,000 characters. A longer text is an error. |
| Hotel text that a plugin replaces | 4,000 characters. The new text has at most 5 times the characters of the hotel text plus 40, and never more than 8,000. Volt drops a longer one. |
| Missing hotel texts in one report | 2,000 texts, at most every 250 ms. The rest comes in the next report. |
| Saved values of one plugin in the browser | 256 KB |
| Message to the server part | 8 KB of JSON |
| Message to the client part | 64 KB of JSON |
| Messages from one player to plugins | 10 per second |
| Answer to `volt.messages.request` | 5 seconds |
| Errors of one plugin in one session | 3. Then Volt stops the plugin for that session. |

## Versions

- `api` in `plugin.json` is the plugin API that a plugin needs, such as `1.11`. Volt refuses a plugin that needs a newer version or another main version, and reports it.
- `contract` in `theme.json` works in the same way for a theme.
- Open access (`volt-plugin-sdk/volt` and `volt-plugin-sdk/renderer`) has no promise between versions. Check a plugin or theme that uses it after each Volt update.

## When a plugin fails

| What happens | What Volt does |
|---|---|
| An error while a window, button or menu entry draws | Removes only that part, and counts an error. |
| An error in a handler, hook, command, timer or promise of the plugin | Catches it and counts an error. |
| 3 errors in one session | Stops the plugin for the session, and removes everything it added. Staff see a notice. |
| An error in the plugin file or in `activate` | Stops the plugin, and removes everything it added. |
| A file that does not load | Skips the plugin, or the file, and reports it. |
| The page freezes or crashes while a plugin starts | On the next load, Volt starts that plugin alone. When the page dies again, the plugin stays off on that device until it has a new version. |
| The server part stops, or has another `messages` number | Stops the client part, or keeps it off. |

## When a theme fails

- An error in a part that the theme replaced: Volt draws its own part in that place for the session.
- An error in the code of the theme, or a theme that is too late: Volt takes back the whole theme, with its values, CSS and parts, and draws its own interface.
- A theme that freezes the page is switched off on that device, as a plugin is.
- The player sees the standard look and a notice in the settings, and can pick another theme.

## Start without plugins

A button on the error screen, a button on the loading screen when the start takes too long, and `?safe=1` at the end of the address start Volt without plugins and with the standard look. This only affects the player who uses it. In this mode, the player can still pick a theme in the settings. The pick shows at the next normal start.

## What a plugin or theme cannot do

- The loading screen and the error screen are always those of Volt. A theme styles the loading screen with values, images and CSS.
- Only a theme replaces parts of the interface. A plugin adds things. A plugin that wants its own window in the place of a window of Volt takes over the link with a hook.
- A theme toolbar does not draw the toolbar buttons of plugins.
- A new or changed plugin or theme reaches a player at the next page load. Development mode is the exception, for authors.
- The code of a stopped plugin stays in memory until the page loads again. Everything that the plugin added is removed.
- Not in the stable API: catalog page layouts, parts that follow an avatar or a furni in the room, new furniture graphics and new avatar effects. Open access can reach them.
