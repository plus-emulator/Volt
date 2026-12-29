# What the plugin API leaves out

Accepted on 29 December 2026.

We compared the plugin API with Volt's plugin SDK 1.10 and added what an author could do there and not here. These parts stay out on purpose.

- **Hooks before a link, a menu or a notice.** They let one plugin silently change what the client or another plugin does. Only chat messages can be changed, because that is what players know from commands and shortcuts.
- **Own editors for Wired boxes.** The client draws the form that the server part describes, with the same fields as its own boxes. An own editor would need the form classes of the client as public API.
- **Buttons in the Me menu and on a Wired variable.** A toolbar button or a link does the same.
- **Texts for each language.** The client speaks one language.
- **Theme values.** Shared parts and the CSS variables of the client already follow the theme.
- **Hotel settings, drawing of photos and pictures of pets.** No official plugin needs them. Add them when one does.
- **A development mode.** `pnpm build:plugins` takes about a second, and the browser console shows the errors.
- **A red button for a dangerous question.** The client has no such button either.

## A link belongs to its plugin

A link of a plugin starts with the plugin's id. Two plugins cannot answer the same link, and a plugin cannot take over a link of the client.
