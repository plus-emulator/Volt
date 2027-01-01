# One packet schema generates the client codecs

Accepted on 28 December 2026.

`packages/protocol/packet-schema.json` describes each packet, and `pnpm generate:protocol` writes the TypeScript codecs. `pnpm check` fails when they differ. PlusEMU does not read the schema yet. When it does, the schema moves there.

Some readers are written by hand. A structure belongs there for one of these reasons:

- **Its shape or length depends on a value in the packet.** The state of furniture and the details of an avatar are examples.
- **It is one number in two fields.** `LongNumber` joins them.
- **A structure of the first kind contains it.** `Friend` is an example. The reader that the generator writes for a structure is private to its file, so a reader by hand cannot call it.

Today that is 42 structures in 39 files. Everything else belongs in the schema. Support for the changing shapes would bring conditions and sums into the schema, and the generator would become a second language for what TypeScript already says.

The file length and function length rules skip generated files, because nobody edits them.

`panelPackets` in the schema names the panel packets. Their readers go into a file of their own, which the client downloads with the first such packet. [The first room pays only for itself](0043-first-room-budget.md) says when a packet belongs in that list.
