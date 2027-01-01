# Server forms are checked when they arrive

Accepted on 1 January 2027.

A hotel can send forms for its own Wired boxes. The client read and checked the whole text again for each box that the player opened, and the lists had no limit. `PluginMessages` now reads the forms once, when the message arrives, and keeps only the forms that pass the check.

- **Limits.** At most 1000 forms, 24 fields in a form, 32 options in a field, 100 characters in a label and 1000 in a text. The limits of a form are the limits of PlusEMU.
- **A form that does not pass** is left out, and its box opens as an unknown box. The other forms still work.
- **A text that is not JSON** counts as an unreadable packet, like every other one. The forms from before it stay.
