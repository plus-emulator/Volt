# The staff tools are the official separate windows

Accepted on 30 December 2026.

It replaces the paragraph of [0019](0019-safety-and-floor-editor.md) that makes the staff desk one panel with a stack of pages.

The owner ordered on 30 December that every window must match the official client's layout files to the pixel. The official client gives staff separate windows, each from its own layout in `moderation/`:

- the start panel (`start_panel`, frame style 100), which opens the other tools;
- the issue browser (`issue_browser`) with the open, own and picked reports;
- the issue handler (`issue_handler`) for one report, with its evidence (`evidence_frame`);
- the room tool (`roomtool_frame`);
- the user info (`user_info_frame` with `user_info`) for one player;
- the room visits (`roomvisits_frame`) and the chat log (`evidence_frame`) of a player or a room;
- the message window (`send_msgs`) and the sanction summary (`modact_summary`);
- the player classification (`userclassification_frame`).

One panel with pages cannot match these layouts, because the official windows sit side by side. Staff compare a report, the player and the room at the same moment. So each tool becomes its own window, built from its layout, with frame style 0 or 100 as the layout says. The logic of the pages and `staff-controls.ts` stay; only the windows change.

The tools stay one lazy chunk, so other players still download none of them. What decision 0019 says about the hotel's empty answers stays in force.

The room tool acts only on the room where the staff player stands, as the official script requires. From a chat log or a report of another room it opens with both send buttons off. PlusEMU accepts the packets from outside, and an earlier version of our client allowed that. The official rule wins, because staff then see the room that they close.
