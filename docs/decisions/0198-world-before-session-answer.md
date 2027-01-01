# The world learns a packet before the session answers it

Accepted on 1 January 2027.

A packet can change what the client knows, and it can make the client send something back. Both are entries in a table made with `createApplier`: a table for the world in an `apply-*.ts` file, and a table named `follow` in the class whose commands answer. So there is one place to look for each answer, and the compiler knows the fields of every packet.

The tables for the world always run first. An answer therefore sees the new state: the session refuses a visitor who did not fit in the list at the door, and the jukebox asks only for songs that are still unknown.
