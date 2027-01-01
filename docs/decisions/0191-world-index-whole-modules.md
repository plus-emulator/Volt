# The index of `world` exports whole modules

Accepted on 1 January 2027.

`packages/world/source/index.ts` is the list of what other packages may read from `world`. It named almost every export of almost every module, so each new type was written twice, and the file reached the limit of 250 lines again and again.

- **A module that is public as a whole is one line:** `export * from`. That is 104 of the 119 modules.
- **A module that hides something lists its public names.** So a list in the index now means: this module has more exports, and they are only for `world`.
- **The check finds names that nobody needs.** With `export *`, the check for unused code no longer saw a public name that no package reads. `knip.json` now sets `includeEntryExports` for `world`, so `pnpm check` refuses such a name in both forms. It found 16 of them, and one was a function that nothing called.

## Rejected

- Several index files, one for each area. The index has one task, and a reader finds a name by search. More files would hold the same list, and the same names would still be written twice.
