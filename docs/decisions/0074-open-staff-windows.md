# The interface holds which staff windows are open

Draft of 30 December 2026.

This adds to [0072](0072-staff-windows.md).

- **The fault.** `StaffDesk` in `world` held the list of open staff windows, with their answers inside the list. `AGENTS.md` says that `world` never holds what the interface shows.
- **The home.** Links ask the interface for a window through the room stage: `openPanel` writes the signal `panelRequest`, and the interface opens the panel. The staff windows now live next to it. `createInterfaceRequests` in `apps/hotel` makes both, and the links and the controls get the same object. The list itself, `createStaffWindows`, is part of `staff-controls.ts` in `interface`, because it is interface state.
- **What `world` keeps.** `StaffDesk` keeps only what the hotel sent: the reports, the ready texts, and the answers by kind and id. It keeps at most 24 answers and drops the oldest.
- **Opening and asking.** A window that shows a record opens first and then asks the hotel for the record. The interface does both with `openStaffWindow` in `staff-panel`, and the staff links do both themselves. So the session sends packets only and knows no windows, and the first room does not load this code.
- **Limits.** At most 12 windows are open; the oldest closes first. A report window shows only while its report is in the list, so a closed report takes its window away.
- **Why not a panel name.** `openPanel` opens one panel per name. Staff windows are many of one kind, one per player, room or report, so they need a list of their own.
- **Opening at sign-in.** The hotel sends its staff packet only to players with staff rights. When it arrives, `StaffDesk` announces `opened` and the start panel opens, on every screen size, as in the official client. A player without staff rights gets no packet, so nothing of the staff windows loads for them.
