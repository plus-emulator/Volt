# The client keeps the facts of each group

Accepted on 1 January 2027.

The room card, the furniture card, the profile and the box of the home room all show facts about a group. They shared one place for the group that the hotel described last. When two of them showed different groups, one lost its name or its marks.

`Groups` now keeps the facts by the id of the group, for at most 500 groups. Each part reads its own group with `followGroupDetails`. While a part shows a group, the session follows that group: it asks for the facts once at the start, and again when the hotel says that the group changed.

A group that the player saw before shows at once with the facts of that time. The newer facts replace them when the hotel answers.

# The interface owns the open group windows

Accepted on 1 January 2027.

`world` held which group window is open, and the interface wrote there. Now `createGroupWindows` in `packages/interface` holds it: the wanted group and its part, the welcome window, the founding form and the window about the club. `apps/hotel` makes it once, so the windows stay open when a game such as SnowStorm hides the interface for a while. Links open group windows through the same object.

`Groups` and `GroupMembers` in `world` hold only what the hotel said. `Groups` announces three events that open a window: the hotel offers the founding form, the hotel founded the group, and the hotel asks for a club membership. When the list of groups or the last window of a group closes, the interface tells the session, which then stops refreshing that list.

Three things changed on purpose:

- A group that the player saw before opens at once with its earlier facts. Before, the window waited for the answer.
- The form to manage a group can show the values of the last visit for a moment, until the hotel answers.
- The search icon of the member list turns only for a search of the player. Before, it also turned when the session refreshed the list.
