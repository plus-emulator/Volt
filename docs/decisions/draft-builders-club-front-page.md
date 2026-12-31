# The Builders Club page has one button at a time

Accepted on 31 December 2026.

The official page "Builders Club" shows one main button. A player with time left sees Subscribe. A player without it sees Try, when the Warehouse has the page that `builders_club.try_page` names. Three hotel variables hold the addresses of the buttons, and a PlusEMU hotel has none of them.

Volt 2 follows the same rule without the variables. Subscribe opens the page `builders_club_membership` of the shop, because PlusEMU sells the membership there and not on a website. Try opens the Warehouse. It shows when the player is not a member and the emulator lets that player place furniture (`builders_club.trial_furni_limit`).

The third official button, Join Once, pays by text message through a web page. It shows only when a hotel names that web page. PlusEMU has no such payment, so we leave the button out.
