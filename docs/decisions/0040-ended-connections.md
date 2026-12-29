# The hotel is asked once why a connection ended

Accepted on 29 December 2026.

PlusEMU closes a replaced or kicked session without a word, and a stopped hotel closes it the same way. The browser reports both as the same close. So when the socket closes, the session opens one more socket without a ticket and closes it again at once. If it opens, the hotel is running and has signed the player out; if it does not, the hotel cannot be reached. The player reads a different sentence for each case.

A socket that stops answering echoes is the third case. It is reported without asking, because the network itself is gone.

When the hotel does give a reason, the client shows it and asks nothing. PlusEMU sends one only when it refuses a login ticket (packet 4000, reason 22), and it announces a planned shutdown with packet 1597 before it closes every connection, so a close after that announcement reads as maintenance. A ban, a second login, a staff kick and missed pings close without a reason, so the check above still decides those. The client reads the other official reason codes as well (ban, signed in elsewhere, hotel closed, idle, maintenance), in case a plugin or a newer PlusEMU sends them.

The client never signs in again by itself: PlusEMU spends the ticket at the first login, so only the website can give a new one.

## A hidden tab shows no new chat bubbles

A hidden tab measures no bubbles and lets their timers run once a minute, so every line spoken meanwhile used to pile up and flash over the room on return. Lines spoken while the tab is hidden go only to the past chat. Bubbles that were already shown rise away as before.
