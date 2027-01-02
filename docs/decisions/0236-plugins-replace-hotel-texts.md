# A plugin may replace the texts of the hotel

Accepted on 2 January 2027.

Players who do not read the language of the hotel want its windows, furniture names and shop in their own. A translator needs to know which texts the client shows, and to show others in their place. This replaces the line on texts for each language in [what the plugin API leaves out](0034-plugin-reach.md): the client still has one language, and a plugin adds the others.

## By text, not by key

`textReplacements` works with the text itself. The same words then need one translation, and furniture titles, badges, quests and shop pages need no key. A plugin hears of a text only when the client shows it and has no replacement for it, so a file with thousands of texts costs nothing. A search looks through the original and the replacement, and reports nothing.

The client asks for the words at the places where texts enter the interface: the tables of texts, the describers of furniture, offers, badges, quests and pets, and the pages of the shop. Windows do not know about it. What is on the screen changes at once, and goes back to the original when the plugin stops.

Names, mottos, room names, chat and messages of players never go through these places.

## What a replacement may hold

A hotel text may hold markup and links that the client follows, so a replacement must not add any. The client keeps the original when a replacement

- has other tags, or the same tags in another order;
- has other places for values, such as `%name%` or `%{count|none|one|%% many}`;
- has an address or a command that the original does not have;
- has control characters, signs that turn the reading direction, or more line breaks than the original;
- is far longer than the original.

The client does not report a text that is an address, a command or a code, and does not replace it. A text that the client sends to the hotel stays the original, such as the command for a trick of a pet.

## Limits

The client keeps 20,000 replacements for each plugin and drops the oldest. Without a plugin that uses this, each text costs one function call.
