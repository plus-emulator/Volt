# A hotel error can end the connection

Accepted on 30 December 2026.

The hotel reports an error with packet 34. For the codes 1001 to 1019 the official client closes its connection, and then shows the same alert as for every connection that closes without a reason: `disconnected.generic`. We do the same. Code 4013 and all other codes show an alert and keep the connection.

A close without a reason was titled "Logged out!" before. The official client uses that title only for reason 0, so reason 0 now has its own ending.

## Where the sentences are

The titles that the hotel names are in `first-room-texts.txt`, which is in memory from the start. So an ending needs no text at the moment when the web server may be gone too. When that file never loaded, the alert has no title and still says how to come back.

Our own sentences of all endings left the first room and load with the alert that shows them. If that code cannot be loaded, the loading screen says that the hotel cannot be reached. Before, it named the exact ending, as decision 0063 says. We accept this, because the code fails to load only when the network or the web server is gone.
