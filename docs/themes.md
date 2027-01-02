# Write a theme

A theme changes how the client looks. It is a folder with a `theme.json`, and players choose it in the settings. This guide builds Evening: plum headings, warm buttons and a line above the toolbar.

## 1. Make the folder

Clone the client at the version your hotel runs and run `pnpm install`. Make the folder `themes/evening` with a `theme.json`. The `id` has the same form as the id of a plugin. `standard` belongs to the client.

```json
{
  "id": "evening",
  "name": "Evening",
  "version": "1.0.0",
  "contract": "2.1",
  "values": {
    "--color-heading": "#7a3b69",
    "--color-focus": "#ffb870"
  },
  "images": {
    "art-button": { "file": "art/button.png", "slice": [6, 6, 6, 6] }
  }
}
```

- `values` sets the custom properties of [`design-tokens.css`](../packages/interface/source/design-tokens.css) and [`window-foundation.css`](../packages/interface/source/window-foundation.css). The official art lies over some colours, so set an `--art-` property such as `--art-field` to `initial` to see the colour behind it. Windows need their frame: replace `art-window`, do not remove it. A value may not hold `url()`.
- `images` replaces pictures, with names that start with `art-` or `icon-`. An `art-` picture is stretched: `slice` says how many pixels of the top, right, bottom and left edge keep their size. An `icon-` picture is only a path, such as `"icon-close": "art/close.png"`.
- Put the files in `themes/evening/public`. The build copies them as they are.

Most themes need nothing more.

## 2. Add stylesheets

`styles` lists stylesheets in `public`. Put the rules in `@layer theme`, which comes after every layer of the client. Three groups of names are safe to use there. Class names are not: they change with every build.

- The custom properties of step 1.
- `--themed-<role>`, which replaces a colour that one window writes itself, such as `--themed-text` and `--themed-sheet`. Liquid glass sets all of them. A role that you leave out keeps the official colour.
- The parts that the components name with `data-part`, such as `panel`, `tab` and `button`. [Decision 214](decisions/0214-named-parts-for-themes.md) lists them.

The build copies `shapes.css` from `themes/shared/public` into every theme, so no file of your own may have that name. Write `"styles": ["shapes.css", "evening.css"]` to get the shapes of Liquid glass and Cyberpunk. They take the official art away, so such a theme must set every role. `--themed-round` is 1 for round corners and 0 for square ones. `themes/cyberpunk` is the shorter example.

With `"hasDarkMode": true` in `theme.json` the settings get a Dark mode switch. While it is on, the page has the attribute `data-dark`, so write the dark colours under `:root[data-dark]`. With `"hasGlassClarity": true` they get a Glass clarity slider, and `--glass-frost` holds its place from 0 (clear) to 1 (frosted).

## 3. Replace a part

A theme may also hold code. Copy `package.json` and `tsconfig.json` from `plugins/lamp-glow`, rename the package, run `pnpm install`, and write `themes/evening/source/theme.tsx`:

```tsx
import type { ReplacedPart, Theme } from '@volt/plugin-api';
import styles from './theme.module.css';

const EveningToolbar = (props: ReplacedPart) => (
  <>
    <props.Standard />
    <div class={styles['glow']} />
  </>
);

export const theme: Theme = {
  activate: (hotel) => {
    hotel.replacePart('toolbar', EveningToolbar);
  },
};
```

`source/theme.module.css`

```css
@layer theme {
  .glow {
    position: fixed;
    inset-inline: 0;
    inset-block-end: var(--edge-bottom);
    block-size: 0.125rem;
    background: linear-gradient(90deg, #7a3b69, #ffb870, #7a3b69);
    pointer-events: none;
  }
}
```

[`PartName`](../packages/interface/source/interface-part/part-names.ts) lists the parts. A component gets three things: `Standard`, the part of the client, `section`, the page a window should open at, and `onClose`, which closes a window. Leave `Standard` out to draw the part yourself. Do not put it in an element with `transform` or `filter`, because the parts of the client place themselves on the screen and such an element moves them.

`hotel` is the same object as in [Write a plugin](plugins.md#the-api), with `replacePart` added. A theme has no `texts` and no server part.

## 4. Build and load

`pnpm build:themes dist/themes` builds every folder in `themes` into `dist/themes/<id>`. It refuses a file that the client would refuse and a picture that is missing.

Copy `dist/themes/evening` to `themes/evening` beside the hotel's client and add `evening` to `theme.choices` in `hotel-settings.json`, or let Plus Manager install it ([Set up a hotel](hotel-setup.md#11-plugins-and-themes)). Reload: the settings have a field Theme under Other settings.

Look at every window that your theme touches, on a computer and on a phone. Text must stay readable. Text and background are often two values, and the official art is light. A dark theme therefore needs a light `--color-text-on-field` and also `initial` or art of its own for every `--art-` property behind that text, such as `--art-field`, `--art-select` and the three of `--art-tab`.

## When a theme fails

An error in `theme.json`, a missing file or an error in the code takes the whole theme off. The player sees the standard look, the settings say that the theme did not load, and the browser console says why. A theme runs with the rights of the client, so hotels should load only themes they trust.
