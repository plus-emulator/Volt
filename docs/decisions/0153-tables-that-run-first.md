# Two tables run before the others

Accepted on 1 January 2027.

Every packet passes all tables in `apply-packet.ts`, in the order of the lines there. For most packets the order does not matter. `giveSoundCue` and `applyNewThingsPacket` stay at the top, because they compare a packet with what the client knew before it:

- The credits sound plays only when the number of credits differs from the number in the purse. `applyPursePacket` writes that number.
- The sound of a new conversation plays only when the conversation had at most one line before the packet. `applyFriendsPacket` adds the new line.
- A badge is new when it is not in the list of owned badges. `applyBadgesPacket` replaces that list.

After a wrong move a sound or a mark is missing or wrong, and no check fails.
