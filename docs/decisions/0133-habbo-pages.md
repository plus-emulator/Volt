# Habbo pages keep their headings and leave out pictures

Accepted on 1 January 2027.

The official client draws a Habbo page with its own small style sheet, `habbopedia_css`. Ours reads the same marks: three sizes of orange headings, paragraphs, bullets, bold orange links and the empty lines `padding-top` and `padding-bottom`. The line breaks of the file itself do not count, as in the official client.

A page is unknown input. The client reads its text and the kind of each block, and builds its own elements. Other tags lose their meaning and keep their text.

- **Pictures.** The official client loads them only from the addresses that its settings allow. Our hotel settings have no such list, so a page shows no pictures.
- **A page that does not load.** The official client then shows nothing. Ours says so in the window, because a link without an answer looks broken.
