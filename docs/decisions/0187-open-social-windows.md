# The interface holds the open chat, report and forums windows

Accepted on 1 January 2027.

`world` held which conversation was open, which report the player was writing and whether the forums window was open. Session, app and interface all wrote this state. It now lives in the interface, as [0074](0074-open-staff-windows.md) did for the staff windows.

- **The home.** `createInterfaceRequests` makes one window for each: `conversationWindow`, `reportWindow` and `forumWindow`. It also makes the windows with Wired rewards. The links, the panels and the controls get the same objects.
- **What `world` keeps.** It keeps what the hotel sent and what the player wrote: the conversations with their lines, the reports of this visit and the pages of the forums. It announces what happened: a conversation started, ended or got a line, a report was sent, or a forum refused the player. The windows act on that.
- **Who reads a conversation.** When a line arrives, the window decides. It asks the session to mark the conversation as read when the player sees it, or to give the sound of an unseen message when the window is closed.
- **Hidden bubbles.** The link that hides the chat bubbles changes only the screen. The choice stands next to these windows, and the preferences no longer hold it.

Forum furniture opens the forum with the same link as the group windows. The forums window opens at once, and the commands of the panels load while it waits for the list.
