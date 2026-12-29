# A panel takes focus when it opens

Accepted on 29 December 2026.

`Panel` focuses itself when it opens and gives focus back to the button that opened it when it closes. A panel opened from a menu gives focus back to the button of that menu, because the menu is closed by then.

A panel leaves focus alone while a field has it. Panels also open by themselves, and a player who types must not lose a word to them.

## Escape closes the panel that has focus

Escape does its closest job first: it puts carried furniture back, closes a menu, a list or a dialog, or empties a search field. Only then does it close the panel. The room therefore listens before the panels do and marks the key as used.

In a text field, Escape first moves the focus from the field to its panel, and only the next Escape closes the panel. Otherwise a player who leaves a field with Escape loses what they typed.

When the element with focus disappears, for example a button that opens another page of the panel, the panel takes the focus back. Otherwise the focus would fall out of the panel and Escape would do nothing.

## Space presses a button

Typing anywhere starts a chat message, except for Space. Space belongs to the control that has focus.

## A shop folder without a page opens its first page

Volt only unfolds such a folder and keeps the page before it. Here the page always belongs to the chosen folder, as it does for the tabs in both clients.
