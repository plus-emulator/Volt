# Small rules of the plugin host and the official plugins

Accepted on 1 January 2027.

## A stopping plugin may act until its cleanup has ended

After the stop, `send`, `ask`, `turnAvatar`, `links.open` and the chat field do nothing. They still work while the plugin cleans up, because some cleanups have to tell the server part something. The build bar tells it that the player holds no furniture any more.

## A chat command holds no hyphen

The client joins the id and the command with a hyphen, and an id may hold hyphens. With hyphens in the command too, `build` with `tool-open` and `build-tool` with `open` would both answer `:build-tool-open`.

## The fishing fight measures its water at most twice a second

The fight follows the pointer over the whole window, so it has to know where its water is. The place follows the avatar, and no browser event tells the plugin when it moves. Reading it on every pointer move costs a layout each time. Half a second is short enough that a player does not notice an old place.

## The height field of the build bar stays a text field

`NumberInput` hands out its number when the player leaves the field. The height of the build bar has to count while the player types. On a phone the field loses the focus only after the tap that places the furniture, and the furniture would get the old height.
