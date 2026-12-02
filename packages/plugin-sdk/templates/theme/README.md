# __NAME__

A theme for the Volt web client, made for contract __CONTRACT__.

- `theme.json` has every value of the contract with its standard value in `tokens`, and every image that has a standard file in `images`. Change what you need and remove the rest.
- `public/theme.css` has an empty rule for every public part name.
- `src/index.tsx` is the code of the theme.
- `npm run build` checks the types and builds the theme into `dist/`. Copy the files of `dist/` into the folder `themes/__ID__/` of Volt, and set `"theme.active": "__ID__"` in `ui-config.json`.
- `npm run dev` builds the theme again on each change and serves it to a test hotel in development mode.
