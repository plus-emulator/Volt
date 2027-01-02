# Guides and the help desk

Accepted on 1 January 2027.

The official client calls a player who helps others a helper and a guide. Our names use **guide**, because "helper" says nothing in code. The window texts keep the official keys.

## The help page asks for a tour or a question

The official help page has one button for both. Its label says tour, but it sends a question. We show both choices, each with its own official text. Only players whose perk allows it see them.

## A pending case does not close the help page

The official client shows the pending case in place of the help page. A player who waits for an answer then cannot reach the safety texts or report a player. We show the pending case as its own window above the help page.

## One window for all stages

A help session and a chat review move through fixed stages, and a player is in one stage at a time. `HelpDesk` in `world` holds that stage. The interface has one window that shows it, so the window keeps its place from the first question to the last thanks.

## Typing is sent when the text starts or ends

The hotel tells the partner only whether the player is typing. The client sends this when the text field changes from empty to filled, and back. It does not send it for each letter.

## Guides who stop using the client go off duty

A guide who does nothing for five minutes goes off duty, like in the official client. Askers then do not wait for a guide who is not there.
