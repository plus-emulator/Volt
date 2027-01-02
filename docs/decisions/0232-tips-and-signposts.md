# The hotel names a landmark, and the page looks for it

Accepted on 1 January 2027.

The hotel can point at a control of the client: with an arrow, or with a text bubble. It names that control, such as `INVENTORY` or `CHAT_INPUT`.

## A name on the button itself

Each control that the hotel can name carries `data-landmark`. `landmarks.ts` holds the fixed list of official names. A name outside that list does nothing. So text from the hotel never becomes a selector.

The effect that flies bought furniture to the inventory uses the same mark.

## A landmark may be out of sight

- In a menu: the menu opens first.
- In a toolbar that the player folded on a phone: the tip or arrow points at the button that unfolds it.
- Not on the page at all: a tip is skipped and the next one shows. An arrow is not shown.

Some official names have no control in Volt: the stories button, the mail entry and the helper entry of the me menu. They are skipped in the same way.

## One tip at a time

The link `helpBubble/add` can name many tips. They wait in one line of at most 40, and the next one shows when the player closes the one before it. A tip is a popover that covers the page, so a press beside the bubble closes it. Escape does too. The place of the bubble comes from a CSS anchor, so it stays at its control when the window changes size.

The arrow is a popover too, because a part of the page cannot take its place from a button in an open menu. It goes away when the player closes that menu, and comes back when the menu opens again. It stays away after a press on the button.

The tips and the arrow load on first use. They are not in the first room's script.
