# Feature list

What a player of Volt can do, and where Volt 2 stands. "Works" means that someone did it in a running hotel, except where the note says otherwise.

## In a room

| Feature                                                                           | State                | Note                                                                                                    |
| --------------------------------------------------------------------------------- | -------------------- | ------------------------------------------------------------------------------------------------------- |
| **Mouse and keys**                                                                |                      |                                                                                                         |
| Click a tile to walk, a chair to sit                                              | works                |                                                                                                         |
| Drag to move the view                                                             | works                | A press becomes a drag after 4 pixels with a mouse and 10 with a finger, as in Volt                     |
| Double click to use furniture                                                     | works                |                                                                                                         |
| Alt click moves, shift click turns, ctrl click picks up furniture                 | works                |                                                                                                         |
| The same three on bots and plants                                                 | works                |                                                                                                         |
| Wheel turns carried furniture both ways                                           | works                | Skips rotations that do not fit                                                                         |
| Escape puts carried furniture back                                                | works                |                                                                                                         |
| Ctrl and wheel, or ctrl alt click, zooms                                          | works                |                                                                                                         |
| Walk with the arrow keys                                                          | works                | A setting, off until the player turns it on                                                             |
| Hand cursor over usable furniture                                                 | works                |                                                                                                         |
| Choose by opaque pixels                                                           | works                | Lamps on tables, avatars behind plants and in the doorway                                               |
| Decorate mode without modifier keys                                               | works                | In the own menu. A plain click moves furniture, bots and plants; nobody walks by accident               |
| **Avatars**                                                                       |                      |                                                                                                         |
| Name of a pointed avatar and of an arriving friend                                | works                |                                                                                                         |
| Turn to a clicked avatar                                                          | works                |                                                                                                         |
| Card with motto, score, badge rank, badges, group, relationships and carried item | works                | Badges, group and relationships were not looked at in this pass                                         |
| Menu of another player                                                            | works                | Trade, mute, kick, ban and rights done with two players                                                 |
| Reason after a kick or on entering while banned                                   | works                | Shown on the hotel view                                                                                 |
| Own menu: dances, signs, actions, clothes                                         | works                | Club moves are locked without a club membership                                                         |
| Badge ranking from the own menu                                                   | works                |                                                                                                         |
| Wave, kiss, laugh, 67, idle, respect, signs                                       | works                |                                                                                                         |
| Avatar with the X-ray effect                                                      | different on purpose | Keeps its shading in greens, decision 0008. Furniture hides it like any avatar                          |
| Window landscapes                                                                 | different on purpose | They continue across walls                                                                              |
| **Chat**                                                                          |                      |                                                                                                         |
| Talk, shout, whisper, bubble styles                                               | works                | The whisper target stays in the field                                                                   |
| Typing sign                                                                       | works                | Ends after ten quiet seconds                                                                            |
| Chat history                                                                      | works                |                                                                                                         |
| Pause after too many messages                                                     | missing              | PlusEMU never sends how long it lasts                                                                   |
| `:d` `;d` `o/` `_o/` `_b` `:kiss` `:67` `:idle` `:sign`                           | works                |                                                                                                         |
| `:jump`                                                                           | works                | Sends what Volt sends; nothing shows for an avatar on foot                                              |
| `:habbicon` with a number                                                         | works                |                                                                                                         |
| `:zoom` `:shake` `:rotate` `:screenshot`                                          | works                |                                                                                                         |
| `:furni` `:chooser`                                                               | works                | `:chooser` stays shut when the room blocks it                                                           |
| `:pickall` `:pickallbc` `:ejectall`                                               | works                | They ask first                                                                                          |
| `:floor` `:bcfloor` `:settings`                                                   | works                | For the owner                                                                                           |
| `:wired` `:wf`                                                                    | works                |                                                                                                         |
| `:var` `:variables` `:inspect` `:inspection`                                      | works                | They open their own tab of the Wired menu; `:variables` and `:inspection` were not typed                |
| `x` after a command as the name of the selected avatar                            | works                |                                                                                                         |
| `:flip` `:iddqd` `:fps` `:togglefps` `:playtest` `:client` `:clientplugins`       | missing              | Tricks and tools for developers                                                                         |
| **Furniture card**                                                                |                      |                                                                                                         |
| Owner, limited number, damage, group, playing song                                | works                |                                                                                                         |
| Move, rotate, pick up, eject, use, buy one                                        | works                | Shown only to players who may do it                                                                     |
| Picture and web page of a billboard                                               | works                | For the room owner with the branding permission. The picture host must allow other sites                |
| Custom variable fields                                                            | missing              | Tools for developers                                                                                    |
| **Furniture**                                                                     |                      |                                                                                                         |
| Lamps, dice, wheel, one way gate, crackable egg                                   | works                | An egg may ask for an effect first                                                                      |
| Trophy, note, photo, badge display, high scores                                   | works                | The photo was not tried: it needs a camera server                                                       |
| Mannequin, football gate                                                          | works                |                                                                                                         |
| Mood light, background colour, area hider                                         | works                |                                                                                                         |
| Stack height, walk height                                                         | works                | The hotel saves a height about 20 seconds later                                                         |
| Coins, effect box, clothes, recycler box                                          | works                | They ask first. Accepted for coins and clothes only                                                     |
| Mystery box                                                                       | works                | Both players get their gift                                                                             |
| Mystery trophy                                                                    | missing              | PlusEMU has no answer for it                                                                            |
| Love lock                                                                         | works                | Closed by two players                                                                                   |
| Crafting table, recolouring, video screen                                         | works                | Crafted a known and a secret recipe. The test hotel lists no videos: one played from an imitated answer |
| Forum terminal                                                                    | works                |                                                                                                         |
| Gnome box, plant seed                                                             | works                | The seed asks first and becomes a plant                                                                 |
| Teleports, rollers, drinks machines                                               | works                |                                                                                                         |
| Rentable space                                                                    | missing              | PlusEMU has only an empty handler                                                                       |
| **Pets and bots**                                                                 |                      |                                                                                                         |
| Pet card, scratch, train, buy food, pick up                                       | works                | A pet may refuse a command                                                                              |
| Bot menu and placing                                                              | works                | Speech and looks are saved. The hotel explains a refusal                                                |
| Time left on plant furniture                                                      | missing              | PlusEMU treats these plants as crackable eggs and never sends a time                                    |
| **Room**                                                                          |                      |                                                                                                         |
| Zoom buttons, previous and next room                                              | works                |                                                                                                         |
| Go back to a visited room                                                         | works                | Up to eight since login                                                                                 |
| Like, favourite, home, link, report                                               | works                | Reading the copied link back was not possible                                                           |
| Settings, rights, rules, words                                                    | works                | The owner can give rights to a friend who is not in the room                                            |
| Floor editor with preview                                                         | works                | The hotel refuses to save while furniture hangs over the edge of the floor                              |
| Warehouse                                                                         | works                | Asks first when a piece hides the room                                                                  |
| Camera and picture of the room                                                    | works                | Not tried to the end: the test hotel has no camera server, and the client says so                       |

## Outside the room

| Feature                                                                                          | State                | Note                                                                |
| ------------------------------------------------------------------------------------------------ | -------------------- | ------------------------------------------------------------------- |
| **Hotel view and purse**                                                                         |                      |                                                                     |
| News articles with a button that follows a link                                                  | works                |                                                                     |
| Bonus rare progress                                                                              | works                | Not tried in this pass                                              |
| Players online goal, landing widgets, navigator that opens by itself                             | different on purpose | Decision 0024                                                       |
| Password and doorbell when a room asks for it                                                    | works                |                                                                     |
| Credits, diamonds, duckets, club days, earnings, help, settings                                  | works                |                                                                     |
| Current quest under the purse, and the next one after it                                         | works                |                                                                     |
| Log out button                                                                                   | missing              | It needs a page of the website to return to                         |
| **Links**                                                                                        |                      |                                                                     |
| `event:` links in news, shop pages and notices open panels, shop pages, rooms, groups and forums | works                | Links that Volt does not follow either appear as plain text         |
| A link that leads nowhere                                                                        | works                | Says so; Volt does nothing                                          |
| **Navigator**                                                                                    |                      |                                                                     |
| Public, all rooms, events, my world                                                              | works                |                                                                     |
| Search by room name, owner, tag or group                                                         | works                |                                                                     |
| Search again                                                                                     | works                |                                                                     |
| Save, use and forget a search                                                                    | works                | Forgetting was not tried in this pass                               |
| Fold a section, show pictures, more rooms and back                                               | works                |                                                                     |
| Room card with event, trade rule, rating, owner, group and tags                                  | works                |                                                                     |
| Favourite, home room, report from the card                                                       | works                | The report was not sent from here                                   |
| Room settings from the card                                                                      | missing              | The room tools open them inside the room                            |
| Create a room, random room, start an event                                                       | works                | Creating was not tried in this pass                                 |
| Popular tags                                                                                     | missing              | PlusEMU sends none                                                  |
| **Shop**                                                                                         |                      |                                                                     |
| Departments, page tree, front page, search                                                       | works                | Long page names are cut                                             |
| Preview that turns, amount, price in two currencies                                              | works                |                                                                     |
| What a bundle holds                                                                              | works                |                                                                     |
| Offers for club members only                                                                     | works                | Leads to the club page                                              |
| One free in six                                                                                  | works                | Same rule as PlusEMU                                                |
| Buy as a gift with wrapping, card and name                                                       | works                |                                                                     |
| Open a gift                                                                                      | works                |                                                                     |
| Pets with breed, colour and name                                                                 | works                |                                                                     |
| Trophies, badge displays, group furniture, recolorable furniture                                 | works                |                                                                     |
| Room event                                                                                       | works                |                                                                     |
| Club membership and payday                                                                       | works                |                                                                     |
| Club gifts and their notice                                                                      | works                | Seen; choosing a gift was not tried                                 |
| Builders Club membership and upgrades                                                            | works                | Bought                                                              |
| Targeted offer                                                                                   | works                | Not tried in this pass                                              |
| Voucher                                                                                          | works                | Not tried in this pass                                              |
| Video offers                                                                                     | missing              | PlusEMU does not support them                                       |
| Claim the cursed dragon pet once                                                                 | missing              | PlusEMU can do it                                                   |
| Marketplace: search, sort, price history, buy, sell, take back, collect                          | works                | A poster shows a broken icon                                        |
| Recycler and its prizes                                                                          | works                | Works only inside a room, as PlusEMU demands                        |
| NFT and collectibles                                                                             | different on purpose | Left out                                                            |
| **Inventory**                                                                                    |                      |                                                                     |
| Search and filter furniture, place, sell                                                         | works                |                                                                     |
| Whether furniture can be traded or recycled                                                      | works                |                                                                     |
| Pets by type and name, bots                                                                      | works                |                                                                     |
| Badges: search, filter by achievement or rarity, wear, reorder, take off                         | works                |                                                                     |
| Effects: activate, wear, time left                                                               | works                | A worn effect counts down, then says "Has run out"                  |
| Marks on new things                                                                              | works                |                                                                     |
| Empty tab that leads to the shop                                                                 | works                |                                                                     |
| **Clothes**                                                                                      |                      |                                                                     |
| Parts, two colours, gender, undo, random, save                                                   | works                |                                                                     |
| Club parts and colours                                                                           | works                | Locked without a club membership                                    |
| Saved figures                                                                                    | different on purpose | Only club members save them, decision 0012                          |
| **Profile**                                                                                      |                      |                                                                     |
| Figure, motto, dates, score, level, badges, groups, relationships, rooms                         | works                |                                                                     |
| Change looks and badges from your own profile                                                    | works                |                                                                     |
| Add as a friend                                                                                  | works                |                                                                     |
| Block after a question, notice on a blocked profile, unblock                                     | works                | PlusEMU refuses to block staff and does not say so                  |
| Hidden profile                                                                                   | missing              | PlusEMU never hides one                                             |
| **Friends and conversations**                                                                    |                      |                                                                     |
| Online and offline friends, groups, search                                                       | works                |                                                                     |
| Requests: ask, accept, decline, accept all, decline all                                          | works                | Decline all asks first                                              |
| Relationship, follow, profile, remove                                                            | works                | Following and removing were not tried in this pass                  |
| Select all and invite                                                                            | works                |                                                                     |
| Meet people                                                                                      | works                | Goes to an open room. The answer when nobody is around was not seen |
| Friend bar with news of friends                                                                  | works                | Achievements, quests and events                                     |
| Conversation with unread count, safety advice and report                                         | works                |                                                                     |
| Notice when a friend comes online, and who may cause it                                          | works                | Not tried in this pass                                              |
| **Groups and forums**                                                                            |                      |                                                                     |
| Popular, new, own, managed groups and invitations                                                | works                |                                                                     |
| Sort groups                                                                                      | works                | In your own lists; PlusEMU orders the others                        |
| Create, edit, delete a group                                                                     | works                | The edit pages were opened; nothing was saved or deleted            |
| Join, leave, favourite, home room, members and their rights                                      | works                | Changing rights was not tried in this pass                          |
| Forum list, unread count, mark all as read                                                       | works                |                                                                     |
| Start a thread, reply, quote, pin, lock, hide, report, rules                                     | works                | Threads were started; the rest was not tried in this pass           |
| **Progress**                                                                                     |                      |                                                                     |
| Achievements, quests, daily tasks, reward tracks, talents, badge ranking                         | works                | A track reward was claimed                                          |
| Calendar, also when none is open                                                                 | works                | No calendar was open, so no door was tried                          |
| Claim earnings one by one or all together                                                        | works                | One was claimed; all together was not tried                         |
| Question before a claim passes the ducket limit                                                  | missing              | The limit is a setting of Volt that is practically off              |
| **Help and safety**                                                                              |                      |                                                                     |
| Report a player, room, conversation or forum message, and read the verdict                       | works                | A player was reported                                               |
| Chat history, own reports, blocked players                                                       | works                |                                                                     |
| Behaviour and safety quiz                                                                        | works                | Ended with wrong answers; the badge was not earned                  |
| "Room safety" warning for windows that players built                                             | works                | Can be switched off in the settings                                 |
| One minute wait after leaving a room with that warning open                                      | missing              |                                                                     |
| Notice at the first room that chat may be read by staff                                          | missing              | Conversations have it                                               |
| Own sanctions                                                                                    | different on purpose | Decision 0019. PlusEMU sends an empty answer                        |
| Own word filter, guides and helpers                                                              | missing              | PlusEMU does not support them                                       |
| **Staff desk**                                                                                   |                      |                                                                     |
| Queue, take and close a report                                                                   | works                |                                                                     |
| Record of a room and of a player, visited rooms, chat                                            | works                |                                                                     |
| Message to a player                                                                              | works                |                                                                     |
| Caution, mute, kick, ban, trade lock, message to a room, close a room                            | works                | Not tried                                                           |
| Buttons by permission                                                                            | works                |                                                                     |
| **Settings**                                                                                     |                      |                                                                     |
| Volumes, chat, camera, invitations, online notices, text size, theme                             | works                | Not every one was tried in this pass                                |
| Hide whispers from Wired                                                                         | works                |                                                                     |
| Keyboard layout                                                                                  | missing              | Volt uses it only for Wired windows                                 |
| **Trading**                                                                                      |                      |                                                                     |
| Ask, offer, accept, confirm, complete                                                            | works                |                                                                     |
| Refusals and cancelling                                                                          | works                | Not tried in this pass                                              |
