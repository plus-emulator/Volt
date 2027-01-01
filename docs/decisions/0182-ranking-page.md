# The interface holds the page of a ranking

Accepted on 1 January 2027.

Every player turns the pages of a Wired ranking alone, so the page number is not a fact of the hotel. `Rankings` in `world` keeps the rankings, the variable that the client follows and its rows. `ranking-boards` holds the page and counts the pages from the rows.

- A new revision, another variable or another page length starts at the first page, as before.
- When a ranking gets shorter, the last page shows. When it grows again, the page that the player chose comes back.
- Choosing the same variable again keeps the rows. Before, it dropped them, and the hotel never sent them again.
