# The list of shop pages is virtual only in a search

Accepted on 1 January 2027.

A search of the shop can show several hundred pages at once. This list is virtual: it builds only the rows that the player sees.

The normal list of pages is a nested list and builds every row. Only one branch is open at a time, so it holds the pages of one department and the children of one page. In the catalogue that we test with this is about 125 rows.

We keep it nested because rows move when a branch opens or closes. The browser then keeps the keyboard focus on the pressed page and keeps that page in its place on the screen. Our virtual lists keep the first row in view in its place, and they reuse a row for another page, so they would lose both.
