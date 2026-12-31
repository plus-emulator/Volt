# The searching icon goes away without a reply

Accepted on 31 December 2026.

The official client shows a turning icon in the log of transactions, in the window of one player's variables and in the list of group members while it waits for the hotel. It turns the icon off only when the reply arrives. PlusEMU does not answer a request that comes too soon after the last one or that names a group it no longer has, and answers a refused change with a notice only, so the icon could turn forever. Ours goes away after ten seconds.

PlusEMU counts the pause between two log requests for the whole session, and the chests page of the Wired menu also asks for the log every 20 seconds. In the official client each window counts only its own requests, so one of the two can stay without a reply. Ours share one pause, and a request that comes too early waits until the pause is over.

The official windows open when the first reply arrives. Ours open at once, so they also show the icon while they wait for the first reply.

The official list of holders has the same icon in its layout, but its script never shows it. Ours has none.

In the list of group members the icon also shows from the first letter that the player types, and when the list loads again after a member changed. The old rows stay until the reply arrives. The three windows share one icon with a stylesheet of its own, so a window about groups loads no art of Wired.
