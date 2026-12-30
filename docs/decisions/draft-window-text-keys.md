# One list names the texts that windows show

The lists in `packages/interface/source/window-text-keys` hold each key that a window reads from the hotel's texts. `useWindowTexts` accepts only these keys, so the type check finds a key that a window reads and no list holds. `pnpm check:repository` finds a listed key that no window reads. A key with a filled part, such as `widget.memenu.dance${danceNumber}`, works when the part has a type with known values.

`pnpm pack:assets` packs exactly these keys. It prints each key that the hotel's texts lack, because a window then shows the key.

For this the asset packer may import `@volt/interface`. It reads only `@volt/interface/window-text-keys`, which has no browser code.

We did not generate the list from the source. A generator cannot know the values of a filled part without the type checker, and the type check already proves the list complete.
