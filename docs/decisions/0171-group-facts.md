# The client keeps the facts of each group

Accepted on 1 January 2027.

The room card, the furniture card, the profile and the box of the home room all show facts about a group. They shared one place for the group that the hotel described last. When two of them showed different groups, one lost its name or its marks.

`Groups` now keeps the facts by the id of the group, for at most 500 groups. Each part reads its own group with `followGroupDetails`. While a part shows a group, the session follows that group: it asks for the facts once at the start, and again when the hotel says that the group changed.

A group that the player saw before shows at once with the facts of that time. The newer facts replace them when the hotel answers.

A profile lists the groups of its player. While a profile is open, the session asks for it again when the hotel says that this player joined, left or preferred a group, and when one of the listed groups is deleted. So no deleted group stays in the window with its buttons.
