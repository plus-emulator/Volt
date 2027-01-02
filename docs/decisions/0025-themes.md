# A theme is a folder with tokens, art and code

Accepted on 29 December 2026. Changed on 2 January 2027: a theme is a folder that a hotel installs, and it may hold code.

A theme is a folder in `themes`, with a `theme.json` ([how a hotel installs one](0208-installed-plugins-and-themes.md)). The player chooses one in Settings, and the choice stays on that device, so a hotel needs no server change.

`theme.json` names the custom properties of `design-tokens.css` and `window-foundation.css` that the theme sets, and the pictures that replace `--art-*` and `--icon-*`. Setting an art property to `initial` gives the plain border and colours of the component. The client writes these values itself, so most themes need no stylesheet, and another theme leaves nothing behind. A theme may add stylesheets of its own, in the layer `theme`.

## Tokens first, code when a part must look different

The two official themes of the first Volt needed 22,000 lines of CSS, because they select its elements one by one. Here a theme sets tokens first, so it does not depend on how a component is built.

A first version of this decision kept code out of themes. That made the first Volt the client with more possibilities, and a hotel that wants its own toolbar expects it from a theme, because it must go when the player chooses another theme. So a theme may name an `entry`. Its code gets the API of a plugin and `replacePart`, which puts a component in the place of one named part of the interface. The component receives the standard part, so it can also keep it and add something.

A plugin gets no `replacePart`. Two plugins that replace the same part would fight, and a player can wear only one theme.

When the code of a theme fails once, the client takes the whole theme off and shows the standard look, and Settings says so. A broken theme would otherwise hide the controls a player needs to choose another one.

A colour that means the same in several windows is a token. A colour of one window stays in the stylesheet of that window, so that it does not load with the first room. It makes no difference whether it stands in a rule or in a property of the window, because a theme can set neither on the root. When a theme needs such a colour, make it a token in `window-foundation.css`. A theme needs it when it stands directly behind or in front of a token colour, such as the chosen row behind a name: with a light text and a light row nobody can read the name.

Text sizes and radii follow [their own rule](0189-sizes-equal-tokens.md).
