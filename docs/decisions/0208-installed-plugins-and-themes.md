# A hotel installs plugins and themes while players are inside

Accepted on 2 January 2027.

Any plugin or theme can be added to a hotel that runs, without a new build of the client. The first Volt could do this, and Plus Manager depends on it for its marketplace.

## The client reads the settings that Plus Manager writes

Plus Manager writes `plugins.enabled`, `plugins.purged`, `theme.active`, `theme.choices`, `theme.standard` and the `marketplace.*` settings into the settings file of a client. Volt 2 reads the same names from `hotel-settings.json`, so Plus Manager needs no second way to write them, and a person without Plus Manager can write them too.

An installed plugin is in `plugins/<id>` and a theme in `themes/<id>`. The client makes the address from the id, so these settings cannot point to another website. `pluginUrls` stays for a plugin that is somewhere else.

`plugin.json` and `theme.json` may name a `base`, such as `releases/1.2.0/`. The other files are in that folder. An update puts the new files beside the old ones and then changes one small file, so a player never loads half an update.

`volt-versions.json` in the build says which plugin API and theme contract the client has. Plus Manager reads it and offers only what fits. Plugins and themes of the first Volt have another main version, so they are not offered.

## What players see during an update

The server part of a plugin is new some minutes before its client files, because Plus Manager first watches whether the new server part keeps running. In that time the old client part cannot talk to it.

- The server part wants another message version, and the files are not there yet: a bar says that the plugin is being updated and will be back in a few minutes.
- The new files are there: the bar offers to reload.
- The old server part comes back, because the update failed: the plugin starts again and the bar goes.

A reload before the files are there would change nothing, so the client never offers it then. It asks for the new `plugin.json` every 15 seconds for five minutes and every two minutes after that, and not while the page is hidden. The message about the coming update goes after five minutes.

A change without a server part raises `marketplace.revision`. The client asks for `hotel-settings.json` every two minutes and offers a reload when the number is higher, unless `marketplace.notify` is `false`. A hotel without `marketplace.revision` is not asked at all.

`marketplace.launchUrl` is the page that gives a player a new ticket. A ticket works once, so a plain reload would end at the login. Without this address the bar asks the player to open the hotel again. A website may show the client in a frame, so the page opens in place of the whole website and not inside that frame.

## Uninstalling

`plugins.purged` lists plugins whose data was deleted, with the number of the install. The client removes what such a plugin kept in the browser. The number keeps the values of a later install.
