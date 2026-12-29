# Chrome 125, Firefox 131 and Safari 18.4 are the oldest browsers

Accepted on 29 December 2026.

Two features set the limit. The client uses the methods of `Iterator`, which came with Firefox 131 and Safari 18.4, and the CSS function `round()`, which came with Chrome 125. The build and the plugin builder target these versions, so nothing is translated for older ones.

`index.html` asks for both features and for WebGL 2 before the client starts. A browser without them shows one sentence. That script uses old syntax, because it must run where the client cannot.

## Younger features need a fallback

These features came to the last of the three browsers after December 2024. The versions are from MDN's compatibility data 8.1.14.

| Feature                                                 | Chrome | Firefox | Safari | In an older browser                      |
| ------------------------------------------------------- | ------ | ------- | ------ | ---------------------------------------- |
| `Iterator` methods                                      | 122    | 131     | 18.4   | The sentence                             |
| `position-area`, `anchor-size`                          | 129    | 147     | 26     | Menus stand at a fixed place             |
| A popover that is anchored to its button without a name | 133    | 147     | 26     | We name every anchor                     |
| `accent-color`                                          | 93     | 92      | 26.2   | Controls keep the browser's colour       |
| `overflow-anchor`                                       | 56     | 66      | 27     | Safari does not adjust the scroll itself |
| `user-select` without a prefix                          | 54     | 69      | 27.3   | The build adds the prefix                |
| `overscroll-behavior` on a list that cannot scroll      | 144    | 150     | none   | The page behind has nothing to scroll    |

## What Safari's engine needs

- An audio context may start only shortly after a click. We create it in the click and hand it to the sound package, which may arrive later.
- Safari ends a composition before it reports the Enter that ended it, so `isComposing` is false. Only the key code 229 tells that Enter apart, although `keyCode` is deprecated.
- A stream from a blob costs more than inflating the art. We give the bytes to the inflater directly.
- WebKit presses the focused button with the Enter that sent a chat line. When the line opens a question that is already loaded, its first button takes that Enter and closes it at once. The chat field cancels every Enter it uses.

## A fault of WebKit on Linux that we leave alone

On 5 of 90 fresh pages, WebKit on Linux showed a furniture preview without art and put that art into the room. Our calls are right on those pages. WebKit paints an image of the page while the graphics context of a room is current, which changes the active texture unit behind the back of ANGLE, the library that runs WebGL there. ANGLE then sends the uploads of the preview to the atlas of the room.

It needs Skia and OpenGL. Safari uses neither, so we expect no fault there, but nobody has checked it on a device. Binding the texture again before each upload does not prevent it, because ANGLE skips a binding that it believes is in place.
