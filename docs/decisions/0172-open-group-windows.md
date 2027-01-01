# The interface owns the open group windows

Accepted on 1 January 2027.

`world` held which group window is open, and the interface wrote there. Now `createGroupWindows` in `packages/interface` holds it: the wanted group and its part, the welcome window, the founding form and the window about the club. `apps/hotel` makes it once, so the windows stay open when a game such as SnowStorm hides the interface for a while. Links open group windows through the same object.

`Groups` and `GroupMembers` in `world` hold only what the hotel said. `Groups` announces three events that open a window: the hotel offers the founding form, the hotel founded the group, and the hotel asks for a club membership. A fourth event closes the window of a group: the hotel deleted the group. When the list of groups or the last window of a group closes, the interface tells the session, which then stops refreshing that list.

Three things changed on purpose:

- A group that the player saw before opens at once with its earlier facts. Before, the window waited for the answer.
- The form to manage a group can show the values of the last visit for a moment, until the hotel answers.
- The search icon of the member list turns only for a search of the player. Before, it also turned when the session refreshed the list.
