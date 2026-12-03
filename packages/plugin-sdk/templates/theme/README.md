# __NAME__

A theme for the Volt web client, made for contract __CONTRACT__. It has level 4: values, images, CSS and code.

- `theme.json` sets theme values in `values` and images in `images`. The contract page lists every value with the place where it shows.
- `public/img/` has the standard images. `public/img/optional/` has the images that Volt also draws in more places once a theme gives them; add one to `images` to use it.
- `public/theme.css` is free CSS. Select the public names `[data-volt-part="..."]` and `[data-volt-window="..."]`, not the classes of Volt.
- `src/index.tsx` is the code of the theme.
- `npm run build` runs `volt-plugin check`, checks the types and builds the theme into `dist/`. Copy the files of `dist/` into the folder `themes/__ID__/` of Volt.
- The hotel lists the theme in `theme.choices` of `ui-config.json`, and each player picks it in the settings. To give it to every player who did not pick, the hotel also sets `"theme.active": "__ID__"`.
- A theme that replaces the settings window or the root should offer the pick with the part `ThemePicker` or with `theme.choices`.
- `npm run dev` builds the theme again on each change and serves it to a test hotel in development mode.
