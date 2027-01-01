# One list names the texts that windows show

Accepted on 30 December 2026.

The lists in `packages/interface/source/window-text-keys` hold each key that a window reads from the hotel's texts. `useWindowTexts` accepts only these keys, so the type check finds a key that a window reads and no list holds. `pnpm check:repository` finds a listed key that no window reads. A key with a filled part, such as `widget.memenu.dance${danceNumber}`, works when the part has a type with known values.

## How to add a key

Add the official key, in alphabetical order, to the list file of its window in `packages/interface/source/window-text-keys`, and read it with `useWindowTexts`. Then run `pnpm check` and `pnpm pack:assets`: the first names a key that a list lacks or no window reads, and the second names a key that the hotel lacks.

A window without a list gets its own file, and `window-text-keys.ts` names that file. Each window area has its own file, so that two branches that add keys to different areas do not meet.

The hotel sends the codes of the navigator's sections. Their titles are in `section-title-text-keys.ts`, and a code that is not there shows as itself.

## What the packer does

`pnpm pack:assets` packs exactly these keys. A key that the hotel's texts lack gets the text of the official bundle, when the hotel owner gives that bundle. The packer prints each key that neither has, because a window then shows the key.

For this the asset packer may import `@volt/interface`. It reads only the three lists `@volt/interface/window-text-keys`, `@volt/interface/first-room-text-keys` and `@volt/interface/wired-text-keys`, which have no browser code.

We did not generate the list from the source. A generator cannot know the values of a filled part without the type checker, and the type check already proves the list complete.
