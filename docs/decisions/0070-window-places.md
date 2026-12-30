# A window opens where the official client opens it

Accepted on 30 December 2026.

This adds to [0061](0061-window-rules.md) and [0068](0068-window-numbers.md).

- **Place.** The official script gives most windows a place by one call that centres them on the whole screen, not on the space between the bars. A few windows have fixed numbers, and the two choosers keep 10 px from the top right corner. `place` in the rules says which. A window without `place` keeps our usual corner, because its official source gives none or we have not found it.
- **Until the player moves it.** The official client fills a window before it centres it. Our content can arrive later, so a window stays centred while its size changes. The first drag or resize ends that.
- **Growing.** Only the inventory corrects its place when it grows, for example for a trade. It moves back from the right edge, and it goes to the middle when it would pass the lower edge. `isRefitted` names this rule. It counts from where the window is, so it also holds after a drag.
- **Progress.** Our window shows what the official client splits over several windows. Achievements open at 20 px from the top and the others in the middle. Our window keeps the 20 px for all its sections, so the section buttons stay under the pointer when a section has another height.
- **Touch and narrow screens.** `place` holds with a mouse on a wide screen. Elsewhere a window keeps our usual corner. The door windows, the room window and the daily messages stay in the middle there by their own styles.
- **Chosen size.** Some of our windows show several official windows as pages. A size that the player chose counts only for pages that open at the same official width and height.
- **Thick button.** The alert and confirmation windows give the thick button a grey tint, and all other windows leave it as it is. So the alert cards have a cut of their own.
- **Button looks.** The first room draws no thick or etched button. `LookButton` holds both looks, so they load with the windows that use them.

## Where the places come from

The numbers are byte offsets in the script of the AIR 56 client, `HabboAirLauncher.app.js`.

| Window            | Place                                    | Constant | Use     |
| ----------------- | ---------------------------------------- | -------- | ------- |
| Furniture chooser | 10 px from the right and the top         | none     | 7867755 |
| Avatar chooser    | 10 px from the right and the top         | none     | 7877199 |
| Forums            | centred, 100 px from the top             | 4828949  | 4837786 |
| Achievements      | centred, 20 px from the top              | 7024878  | 7032792 |
| Clothes           | 100, 30                                  | 3716005  | 3717978 |
| Music             | 80, 0                                    | none     | 8254596 |
| Wired keyboard    | 100 px from the right, centred in height | 9332253  | 9334282 |

The call that centres a window is at 2829428. The rule for a growing inventory is at 6406535. The official keyboard never passes the left edge; ours is kept inside the screen, which covers that.

The daily messages take their size, frame style 1 and colour `0x4c4c4c` from `notifications/motd_notification_xml`. The green of the thick main button is the colour of style 6 in `window-manager/habbo_element_description_xml`.
