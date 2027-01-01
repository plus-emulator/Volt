# Wired tools use the packets of the official client

Accepted on 29 December 2026.

PlusEMU carries several generations of packets for the same Wired tools. We use only those its source labels as belonging to the official client. The others, 5101 to 5103, 9461, 9462, 9480 to 9483, 10021 to 10115, 65307, 65441 and 65465, are variants that Volt added. The official ones cover everything Volt shows, so one generation is enough. We also skip 940 and 1002, because 2633 always sends the difference, and 2439, because 161 and 291 already tell the result.

The menu, a chest, a trade, a contract and a reward are separate lazy chunks. The monitor, the variables, the holders and the inspection ask again every half second, as the official client does. The room log asks again every 2.5 seconds. They ask only while they are open and the browser tab is visible. Logs and holdings load by page.

The hotel sends the settings of a chest as properties of the furniture, so the panel reads them there and keeps no copy. Everybody in the room receives them, and the panel derives from them what a visitor may do. The hotel checks every request again.

A Wired trade looks like a trade between players, so both use one table with offers, inventory and a countdown before the last confirmation. The inventory shows only furniture that the terms accept. The hotel does not say which furniture is worth credits, so the client recognises it by the class name prefix `CF_`.

A contract keeps changes in the panel until the player saves it. The search cannot tell which furniture may be traded, so the hotel refuses such a contract and the panel stays open.

PlusEMU sends no result when chests are locked together. The new state arrives with the properties of each chest.

The donation tool gives staff furniture for a sandbox. It is the official window, opened by `:donate`, for players with `catalog.self_donation`, and the hotel checks the permission again.
