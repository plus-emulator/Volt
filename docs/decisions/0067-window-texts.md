# Windows show the hotel's own words

Accepted on 30 December 2026.

The official layouts name each word by a key, such as `friendlist.tip.follow`. The words belong to the hotel, and hotels change and translate them.

`pnpm pack:assets` writes the words of our windows to `packed/window-texts.txt`. The client loads the file when the first window opens that needs it, so the first room does not wait for it. The file stays in memory after that, so it loads once in a visit. A component reads a word with `useWindowTexts`.

A key without a word shows the key, as the official client does. We keep words of our own only where the official client has no key.
