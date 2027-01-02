# Shared components name their parts for themes

Accepted on 2 January 2027.

Liquid glass and Cyberpunk must look like the themes of the same name in Volt. Players know those shapes: round or square corners, tabs without art, glass edges, glowing outlines. Tokens change colours and sizes, but they cannot give a tab another outline or move a title.

A shared component therefore gives its element a `data-part`, such as `panel`, `title`, `tab`, `button`, `field` or `toolbar`. A theme selects that name, a few other `data-` names such as `data-icon`, and check boxes and radio buttons. It never selects a class, and it never selects another control of the browser by its element, because a plugin may draw its own. The name says what the part is, so a component can change its class names without breaking a theme. A part that only one window has keeps its own stylesheet and follows [themed roles](0213-themes-in-the-settings.md).

A theme may also select the direct children of a part, such as the columns of the purse. Whoever changes those children looks at the part in both themes.

`themes/shared/public/shapes.css` holds the shapes, and both themes list it in `styles`. Each theme holds its own values, as `--themed-*` roles and tokens. Cyberpunk also holds its font and the few rules that need it. `--themed-round` is 1 for Liquid glass and 0 for Cyberpunk, and every radius is multiplied by it.

The Standard look reads none of this. A player who never chooses a theme downloads only the names.

## The names

These names are a contract with every hotel's theme. Renaming one breaks those themes.

| Names                                                                             | Part                                                                                                    |
| --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `panel`, `modal-card`, `small-panel`                                              | A window, the card of an alert or question, and the small windows such as the own menu and the settings |
| `title`, `close`, `help`, `corner`                                                | The title, buttons and resize corner of a panel                                                         |
| `tab`, `button`, `danger`, `field`, `select`, `wired-select`                      | The controls. `danger` holds a button that cannot be undone                                             |
| `cell`, `stack-size`, `count`, `well`, `band`, `progress`, `price`                | The shared pieces inside a window                                                                       |
| `toolbar`, `opener`, `list`, `chat-bar`, `friend-bar`, `friend-tab`, `face`       | The lower edge of the page                                                                              |
| `purse`, `purse-offer`, `purse-help`, `purse-logout`, `purse-settings`, `balance` | The purse and what hangs below it                                                                       |
| `side-card`, `heading`, `fold-button`, `fold-arrow`                               | The cards on the right, and the buttons that fold them and the toolbar                                  |
| `room-tools`, `room-tool`, `handle`, `zoom`, `step`, `trail`, `trail-end`         | The tools of the room                                                                                   |
| `selection-card`, `menu`, `high-scores`                                           | What belongs to something in the room                                                                   |
| `section`, `section-rooms`, `banner`, `room-search`                               | The navigator                                                                                           |
| `row`, `page-header`, `promotion`, `voucher`, `stage`, `purchase`, `prompt`       | The shop                                                                                                |
| `page`, `trade-slot`                                                              | The inventory and the trade                                                                             |
| `folding-header`, `tray`                                                          | The friend list                                                                                         |

## Rejected

- Tokens for every shape. The first room would carry a long list of values that the Standard look never uses.
- The shapes written in both themes. They were the same rules twice with other colours.
