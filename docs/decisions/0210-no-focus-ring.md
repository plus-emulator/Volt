# Controls show no focus ring

Accepted on 2 January 2027.

We drew a yellow ring around the control with the keyboard focus. A text field shows that focus also after a mouse click, so the ring appeared in normal play. The official client draws nothing around a field, a button or a row that is in use.

- One rule in `design-tokens.css` removes the ring of the browser for the whole interface. No window or plugin draws its own.
- A control that changes its look under the pointer can show the same look with the focus.
- A mark for the chosen colour or tab is not a ring and stays.
- A player who uses only the keyboard no longer sees which button has the focus. A text field still shows its caret.
