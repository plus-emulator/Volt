# A window opens where the official client opens it

Accepted on 30 December 2026.

This adds to [0061](0061-window-rules.md) and [0068](0068-window-numbers.md).

- **Place.** The official script gives most windows a place by one call that centres them on the whole screen, not on the space between the bars. A few windows have fixed numbers, and the two choosers keep 10 px from the top right corner. `place` in the rules says which. A window without `place` keeps our usual corner, because its official source gives none or we have not found it.
- **Until the player moves it.** The official client fills a window before it centres it. Our content can arrive later, so a window stays centred while its size changes. The first drag or resize ends that.
- **Growing.** Only the inventory corrects its place when it grows, for example for a trade. It moves back from the right edge, and it goes to the middle when it would pass the lower edge. `isRefitted` names this rule. It counts from where the window is, so it also holds after a drag.
- **Chosen size.** Some of our windows show several official windows as pages. A size that the player chose counts only for pages that open at the same official length.
- **Thick button.** The alert and confirmation windows give the thick button a grey tint, and all other windows leave it as it is. So the alert cards have a cut of their own.
- **Close button on touch.** The button itself stays as small as its picture. An invisible area around it takes the touch and is at least 44 px. A tool that measures the button's own box reports 19 by 20 px.
