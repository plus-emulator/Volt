# The inventory filters furniture by packed traits

Accepted on 29 December 2026.

Volt's inventory has a list of furniture types, such as Sittable, Wired and Windows. The category that PlusEMU sends does not tell most of them: a coin, clothes and a pad of stickies all arrive as ordinary furniture. So these types come from the furniture data of the hotel.

`pack:assets` applies Volt's rules to that data and writes `furniture-traits.txt`, one line for each kind of furniture. The client loads this file, 3.8 KB with Brotli, when a player first chooses a type. `furniture-names.txt` belongs to the first room, so the traits are not in it. A hotel that updates its client packs its assets again. Until then, the types that need a trait find nothing.

`Ltd` needs no trait, because the inventory packet carries the serial number.

`Collectibles` is left out. Volt lists it, but its rule finds nothing, whatever a player owns.
