# Plugin windows look like the windows of Volt 1

Accepted on 1 January 2027.

Players know the official plugins from Volt 1, so their windows keep that look. Three rules come from it.

- **A plugin window opens in the middle.** It opened in a corner before, over the window that the player came from. A plugin gives `width` when its window has a fixed width.
- **A dangerous step is red.** Volt 1 had a red button and a red title bar for a step that the player cannot undo. `LookButton` with the look `danger` and a question with `isDangerous` give them back. Habbo has no such button, so the client itself does not use it. This replaces the line in [what the plugin API leaves out](0034-plugin-reach.md) that kept it out.
- **The window of `:commands` belongs to the command list plugin.** The plugin knows each command with its usage and description, and the client gets only plain text. When the plugin has the list, it answers `:commands` itself. Without the plugin, or before the list is there, the line goes to the server and the client shows the answer as Habbo does.

## The colour of a lamp comes from its finished picture

The light takes its colour and its height from the picture that the player sees: every layer of the lamp drawn over the one below. A layer that another one covers gives no colour. Each layer alone gave the red lantern pink light.
