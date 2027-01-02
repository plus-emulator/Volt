# The hotel scene is a plugin that replaces the reception

Accepted on 2 January 2027.

The plugin `hotelscene` shows a picture of the whole hotel behind the hotel view, as its version for Volt does. Three additions to the plugin API make it possible. None of them changes what a plugin could do before, so the API version stays.

- `addPart('reception', …)` takes the place of the reception. When the plugin removes the part or stops, the reception is back. A part that fails to render stops its plugin at once, because the hotel view would stay empty.
- `hideNews('promotions')` and `hideNews('bonusRare')` take one kind of news off the hotel view.
- `locateImage` finds a picture in the hotel's image folder.

Volt's version selected the elements of the client and hid them with a stylesheet. A change of the client then broke the plugin without an error.

## The pictures belong to the hotel

The five pictures are in `reception/scenes` of the image folder, next to the pictures of the reception. An update of the plugins replaces the folder of each plugin, so pictures in there would be lost. A fixed place needs no setting.

When the picture of a moment does not load, the normal hotel view is shown at that moment. The plugin does not try that picture again until the player loads the hotel again.

## What a plugin cannot hide

A plugin cannot hide the parts that other plugins add to the hotel view. They have no title to list, and no official plugin adds one. A plugin that adds such a part can offer its own setting with `addSetting`.

In the hotel scene both kinds of news are hidden, because they would cover the hotel. Parts of other plugins stay above the scene.

## Differences from Volt

- The sky fades together with the picture. In Volt the sky jumped to the next moment halfway.
- The card shows only the name until the first count arrives. Volt said that nobody was there.
- A tap on a touch screen opens the room at once. Volt first showed a card with a button.
- The areas are drawn again along the edges of the buildings.

## The package

`@volt/hotel-scene` is on the list of packages with the same libraries as every other plugin.
