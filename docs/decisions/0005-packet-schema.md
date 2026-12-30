# One packet schema generates the client codecs

Accepted on 28 December 2026.

`packages/protocol/packet-schema.json` describes each packet, and `pnpm generate:protocol` writes the TypeScript codecs. `pnpm check` fails when they differ. PlusEMU does not read the schema yet. When it does, the schema moves there.

The states of furniture and the details of avatars change shape with a number inside the packet. Their readers are written by hand, because support for such shapes would make the generator larger than the two readers it replaces.

The file length and function length rules skip generated files, because nobody edits them.

`panelPackets` in the schema names the panel packets. Their readers go into a file of their own, which the client downloads with the first such packet. [The first room pays only for itself](0043-first-room-budget.md) says when a packet belongs in that list.
