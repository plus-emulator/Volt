# A plugin sets its own colours as tokens on the page

Accepted on 1 January 2027.

A plugin that has colours of its own sets them once, as `--<plugin id>-<word>` on `:root` inside `@layer tokens`. Its parts read them with `var()` and no second value. The vote plugin does this in `vote-colors.css`.

A plugin window may also give its title as a function. The title then changes with the state of the plugin.

## Why

A theme changes one token, and every part of the plugin follows. The theme layer comes after the token layer, so a theme needs no stronger selector. `pnpm check` also refuses a property that nothing sets, which finds a typing mistake in a token name.

The vote window names the hotel in its title. The name comes from the server after the plugin adds its window, so a fixed text cannot hold it.

## Rejected

- `var(--habboretros-panel, #f4f4ef)` in each part. The same colour would stand in many files, and the check refuses it.
- Colours in `plugin.json`. A plugin has free CSS, and a colour there would need a rule in the host.
