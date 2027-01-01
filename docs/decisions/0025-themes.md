# A theme is one stylesheet of tokens

Accepted on 29 December 2026.

`themes` in `hotel-settings.json` lists the themes a hotel offers. The player chooses one in Settings, and the choice stays on that device, so a hotel needs no server change.

A theme loads after the skin, in the same cascade layer. It sets the custom properties of `design-tokens.css` and `window-foundation.css` and may replace or remove `--art-*` and `--icon-*`. Setting an art property to `initial` gives the plain border and colours of the component.

## Themes hold no code

Volt's themes may replace parts of the interface with their own code, and its two official themes needed 22,000 lines of CSS because they select its elements one by one. Here a component must take its colours from tokens, so a theme does not depend on how a component is built. A hotel that wants other parts, such as its own toolbar, writes a plugin.

When a theme cannot reach a colour, give that colour a token.

A colour that only one window uses is declared in that window, so that it does not load with the first room. A theme cannot set such a colour on the root. When a theme needs it, move it to `window-foundation.css`.
