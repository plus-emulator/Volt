# Where the numbers of the trade and the chest come from

Accepted on 30 December 2026.

The byte offsets are in the script of the AIR 56 client, `HabboAirLauncher.app.js`.

- **Longest name.** A name from a packet keeps 125 letters. PlusEMU stores a player's name in `users.username`, a `varchar(125)`.
- **Similar names.** The letters that are compared, the groups of letters that look the same, and the limits of 2 letters in another case and 2 missed marks are at 6351990.
- **Time left.** A Wired trade shows its time when less than 120 seconds are left, at 6484003.
- **Terms.** A contract has at most 3 payments, and a payment or a reward has at most 5 parts. PlusEMU refuses more in `WiredChestContracts.Valid`, so the client drops more where the packet arrives.
- **Chest window.** `chest_generic_xml` holds the width of 460 px, the limits of 415 to 595 px and 390 to 730 px, the top of 51 px and the footer of 123 px for a Wired chest. The frame adds 35 px to the height.
- **Contents.** The script near 9928300 gives the contents the height of their own layout: 264 px in `furni_chest_contents_xml` and 263 px in `coins_chest_contents_xml`. The 254 px in `chest_generic_xml` never show.
- **Footers without Wired.** The script near 9922900 hides rows, and the lists close up. Without the lock row of 41 px and its space of 4 px, 78 px are left. A visitor also loses the capacity row of 30 px and its space of 4 px, which leaves 44 px. These two are sums of layout numbers, not numbers from a source.
