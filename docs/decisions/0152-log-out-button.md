# The purse always shows Log out

Accepted on 1 January 2027.

The official purse always has the red Log out button between Help and the settings. It restarts the client, which then shows its own login page. Our client has no login page, because players sign in on the website of the hotel.

So the button ends the connection and opens the `logoutUrl` of the hotel. A hotel without that setting gets the messages that Volt sends: `logout` to the page around the client, or `logout-requested` on the channel `hotel-session` to the other tabs of the website. The website then ends its own session, and the client shows that the player logged out.
