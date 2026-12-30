# Cards, low tabs and door windows measure like the older official windows

Accepted on 30 December 2026.

This adds to [0052](0052-window-frames.md), [0061](0061-window-rules.md) and [0068](0068-window-numbers.md). Offsets are bytes in the script of the AIR 56 client, `HabboAirLauncher.app.js`.

- **Cards.** The question card follows `habbo_window_confirm_xml`, the alert card `habbo_window_alert_xml`, and the card with two choices `StripClubItemsInfo`. The official title is centred and never shortened: a long title runs under the close button. Ours does the same with a mouse. The phone form cuts it with an ellipsis, because a finger must see where the close button is.
- **Low tabs.** Some older windows have a tab row of 21 px instead of 32 px. `look="low"` on `TabBar` names it. With touch the tabs stay 44 px high.
- **Critical messages.** A notice whose `alertStyle` is `critical` has a red frame. The colour is a constant of the script at 6971405, so the packer knows it and no layout does.
- **Door windows.** The doorbell, the password and the room list open with their middle on the pointer (6665074, 6667218, 6766615). `place: 'press'` does this for the first two, from the last press on a room that is closed. Without a press, for example from the keyboard, the official window stays where its layout puts it. Ours opens in the middle, because the layout place lies under our room list.
- **The room list and the pointer.** The list notes the press, not the window, because the window loads after the press and cannot know it.
- **Resize corner.** The official shop draws its corner over the page, in the last 13 px of the page. The marketplace list ends 13 px above the end of its page, so its scrollbar stays free. Our page keeps the same 13 px.
- **Browser height.** A window with a `place` is placed again when the browser changes size, until the player drags it. The official client places ordinary windows once and leaves them. Browser windows change size more often, and the lower buttons were then out of reach. A centred window that is taller than the browser starts at the top edge, so its close button stays in reach. The official one passes the top edge. The same holds for a window that must stay inside: the top and left edges win over the bottom and right ones. The title bar holds the close button and is the part to drag, so without it the window is stuck. The lowest part of such a window is out of reach until the browser is higher.
- **Cards on touch.** Letters are larger on touch, so a card is at least 324 px wide there. The title of the club clothes card then ends before the close button.
- **Help.** The start of Help is `topics_flow_help_xml`, a style 3 window of 448×522 that does not move, not `main_help_xml` with its title above the frame. Only the quiz keeps that frame, because `habbo_way_quiz_xml` has it.
