# The toolbar shows Wired only to players who turned it on

Accepted on 30 December 2026.

The official toolbar shows its Wired button when three things hold: the hotel has the Wired menu, the player may read the Wired of the room, and the player turned on the toolbar button in the settings of the Wired menu. PlusEMU keeps that choice in `users_settings.wired_menu_button` and sends it with the other preferences. A new player has it off.

We follow the last two. A player who never made the choice opens the menu with `:wired` and turns the button on there. PlusEMU sends nothing that says whether the hotel has the menu, so we do not ask for it.

This changes a sentence of decision 0060, which gave the button to every player who may read the Wired of the room.
