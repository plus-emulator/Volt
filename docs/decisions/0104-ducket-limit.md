# A hotel names its ducket limit in the hotel settings

Accepted on 31 December 2026.

The official client asks the player before a claim takes the duckets above `duckets.soft_limit`. PlusEMU sends no such limit, so the client cannot learn it from the server.

- The optional setting `ducketLimit` in `hotel-settings.json` holds the limit.
- Without the setting there is no limit and no question.
- The question only informs. After OK the claim is sent as before, and the server decides what the player gets.
