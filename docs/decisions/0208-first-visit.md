# The first visit replaces the whole interface

Accepted on 1 January 2027.

A new player chooses a style and a first room before the hotel opens. The hotel names the steps when the player signs in. `FirstVisit` in `world` holds the open step, and the interface shows `first-visit.tsx` instead of every other window while a step is open.

## Notices wait

A notice that arrives during the first visit stays in `Announcements`. It is shown when the visit is over, so a notice never covers a name or a room.

## The player's own name is filled in

The official client starts with an empty name field, because its accounts have no chosen name. A player of this hotel may have chosen a name on the website already. So the field holds that name and it counts as free. The official hint shows when the player empties the field.

## The words of the name field are in the code

The official client has keys for the hint and for the four refusals, but no hotel text has them. It then shows its own English words. `name-box.tsx` holds the same words, because a text key without a text would show nothing.

## The rows show the clothes for starters

The list of clothes marks some of them as `preselectable`. The official client shows only those on this screen, in the order of the list. The packed clothes rules keep that place as the mark `f` with a number.

## The looks that the dice draws are in the code

The official client draws from a fixed list of 25 looks for boys and 25 for girls. They belong to this screen only, so they are in `starter-figures.ts` and load with it.

## The room is entered once

The hotel answers the choice of a room with the room number and then reports the new room as made. The second message opens the room, the same as after the window that makes a room. The first message only keeps the room as the home room.

## The lobby is a suggestion, not a room number

The window that invites a beginner to the lobby sends the official words `predefined_noob_lobby`. The hotel decides which room that is. The client does not know the room, so a hotel can change it without a new client.
