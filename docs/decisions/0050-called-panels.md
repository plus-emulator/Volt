# A panel that is called again comes to the front by itself

Accepted on 30 December 2026.

A link, a command or a section change can call a panel that is already open. The panel then takes the highest layer in the same update as the call. It does not wait for a focus event, because a panel that already holds the focus gets none.

The panel takes the focus only when the focus is outside it. A player who types in a field of that panel keeps the field, as decision 0038 asks for panels that open by themselves.
