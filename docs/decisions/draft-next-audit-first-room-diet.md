# An element lists its attributes, and `Show` chooses a component

Accepted on 1 January 2027.

Two functions of Solid may not be used: a spread on an element, such as `<header {...grip}>`, and `dynamic` from `@solidjs/web`. The linter refuses both.

## Why

Solid is one file in the first room, and the bundler keeps a function of it when any window uses that function. A spread on one element needs code that can set every kind of attribute, which is 1.2 KB. `dynamic` needs the same code and two lists of all SVG and MathML elements, 2.5 KB together. Only seven elements and four windows used them, and none of these is in the first room.

## What to write instead

- Write each attribute of an element. A spread on a component stays allowed, because it needs none of this code.
- Choose a component with `<Show when={PAGES[name()]} keyed>{(Page) => <Page />}</Show>`. It makes the component anew when the choice changes, as `dynamic` did.

# The plugin API loads with the first plugin

Accepted on 1 January 2027.

`apps/hotel/vite.config.ts` keeps `plugin-api` out of the chunk `index`. The client itself uses nothing of it, and a hotel without plugins paid 0.5 KB for it. The plugin host imports it too, so it is there before a plugin asks for it.

Solid stays in `index`. The client and the plugins must share one copy.
