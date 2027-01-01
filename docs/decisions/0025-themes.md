# A theme is one stylesheet of tokens

Accepted on 29 December 2026.

`themes` in `hotel-settings.json` lists the themes a hotel offers. The player chooses one in Settings, and the choice stays on that device, so a hotel needs no server change.

A theme loads after the skin, in the same cascade layer. It sets the custom properties of `design-tokens.css` and `window-foundation.css` and may replace or remove `--art-*` and `--icon-*`. Setting an art property to `initial` gives the plain border and colours of the component.

## Themes hold no code

Volt's themes may replace parts of the interface with their own code, and its two official themes needed 22,000 lines of CSS because they select its elements one by one. Here a theme sets tokens, so it does not depend on how a component is built. A hotel that wants other parts, such as its own toolbar, writes a plugin.

A colour that means the same in several windows is a token. A colour of one window stays in the stylesheet of that window, so that it does not load with the first room. It makes no difference whether it stands in a rule or in a property of the window, because a theme can set neither on the root. When a theme needs such a colour, make it a token in `window-foundation.css`. A theme needs it when it stands directly behind or in front of a token colour, such as the chosen row behind a name: with a light text and a light row nobody can read the name.

Text sizes and radii follow [their own rule](0189-sizes-equal-tokens.md).
