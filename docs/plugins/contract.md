# The contract

The contract is the list of names that a theme uses. It has its own version. Inside one version, names are only added, so a theme keeps working in a Volt update with the same main contract version. A theme states the version it is made for in `contract` of `theme.json`.

The SDK has the same lists as files: `volt-plugin-sdk/contract/values.json`, `images.json`, `part-names.json`, `windows.json` and `parts.json`, and a schema for `theme.json`. The theme template takes them from there.

- **Values** are CSS variables on the page root. A theme sets them in `tokens`. Some values are read only by a few windows, so a change shows only there.
- **Images** replace pictures of Volt in `images`. Each image is also a CSS variable on the page root, such as `--volt-image-window-frame`.
- **Part names** are the values of `data-volt-part` on the building blocks of Volt. Theme CSS selects them.
- **Window names** are the values of `data-volt-window` on each window. Theme CSS selects one window with them, for example `[data-volt-window="navigator"] [data-volt-part="window-header"]`.
- **Parts** are the ids that theme code can replace with `theme.parts.replace`.
- **Named places** are places that a part holds for another part. A theme part marks them with `Place`.

<!-- contract:start -->
Contract version: **1.1**. Written by `node scripts/check-plugin-docs.mjs --write` from the contract files of the SDK.

### Values (74)

| Name | Standard value |
|---|---|
| `--catalog-builder-select` | `#ff8d00` |
| `--catalog-builder-select-outer` | `#ffb53c` |
| `--catalog-standard-bg` | `var(--habbo-frame-surface)` |
| `--catalog-standard-blue` | `var(--habbo-blue)` |
| `--catalog-standard-blue-dark` | `var(--habbo-blue-header)` |
| `--catalog-standard-border` | `#9d9d96` |
| `--catalog-standard-border-dark` | `#6f6f6a` |
| `--catalog-standard-muted` | `var(--habbo-text-muted)` |
| `--catalog-standard-panel` | `var(--habbo-panel)` |
| `--catalog-standard-select` | `var(--habbo-select)` |
| `--catalog-standard-select-outer` | `var(--habbo-select-outer)` |
| `--catalog-standard-text` | `#222222` |
| `--fp-text` | `#2b2b2b` |
| `--habbo-blue` | `#418db0` |
| `--habbo-blue-header` | `#0e3f52` |
| `--habbo-blue-header-border` | `#376275` |
| `--habbo-close` | `#921911` |
| `--habbo-danger` | `#a81a12` |
| `--habbo-frame-surface` | `#e9e9e1` |
| `--habbo-nav-border` | `#eceae0` |
| `--habbo-panel` | `#f7f7f2` |
| `--habbo-purse-credit` | `#d5af22` |
| `--habbo-purse-diamond` | `#38caeb` |
| `--habbo-purse-divider` | `#444444` |
| `--habbo-purse-ducket` | `#d787d7` |
| `--habbo-purse-hc-text` | `#00c1c4` |
| `--habbo-select` | `#63c5e9` |
| `--habbo-select-outer` | `#82d1ed` |
| `--habbo-success` | `#00800b` |
| `--habbo-surface` | `#dfdfdf` |
| `--habbo-surface-warm` | `#ecece4` |
| `--habbo-tab` | `#b6bec5` |
| `--habbo-text` | `#151515` |
| `--habbo-text-muted` | `#666666` |
| `--inv-accent` | `var(--habbo-blue)` |
| `--inv-beige` | `var(--habbo-surface)` |
| `--inv-border` | `#0f1b22` |
| `--inv-empty-title` | `#dd0000` |
| `--inv-line` | `#6b6f73` |
| `--inv-surface` | `var(--habbo-frame-surface)` |
| `--navigator-air-header` | `#377998` |
| `--navigator-air-name` | `#0f557b` |
| `--navigator-air-orange` | `#fba800` |
| `--navigator-air-row` | `#d6eeff` |
| `--navigator-air-row-alt` | `#ffffff` |
| `--navigator-air-surface` | `var(--habbo-nav-border)` |
| `--notification-command-search-bg` | `#fff` |
| `--notification-command-search-border` | `#a8a8a8` |
| `--rta-bg` | `var(--habbo-surface-warm)` |
| `--rta-blue` | `var(--habbo-blue)` |
| `--rta-blue-dark` | `var(--habbo-blue-header)` |
| `--rta-blue-light` | `#dcecf5` |
| `--rta-border` | `#9d9d96` |
| `--rta-border-dark` | `#5f5f59` |
| `--rta-danger` | `#b83b32` |
| `--rta-green` | `#1a7f2c` |
| `--rta-muted` | `#60605a` |
| `--rta-panel` | `var(--habbo-panel)` |
| `--rta-panel-alt` | `#e9e9df` |
| `--rta-panel-top` | `#fffdf5` |
| `--rta-premium` | `#6b3fa0` |
| `--rta-premium-light` | `#ece1f6` |
| `--rta-text` | `#20201d` |
| `--volt-card-border` | `#0f1b22` |
| `--volt-card-focus` | `#ffd95a` |
| `--volt-card-header` | `#347d93` |
| `--volt-card-radius` | `6px` |
| `--volt-card-surface` | `var(--habbo-surface, #dfdfdf)` |
| `--volt-card-tabs-background` | `#ffffff` |
| `--volt-card-text` | `var(--habbo-text, #151515)` |
| `--volt-card-title` | `#ffffff` |
| `--volt-hud-strip` | `rgba(46, 45, 41, 0.78)` |
| `--volt-reward-track-text` | `#000000` |
| `--volt-toolbar-background` | `rgba(46, 45, 41, 0.6392156862745098)` |

### Images (76)

A sliced image takes border sizes: top, right, bottom, left. An image with "more places" is also drawn in more places when a theme gives it.

| Name | Border sizes | Note |
|---|---|---|
| `button` | 3 3 3 3 |  |
| `button.black` | 3 3 3 3 |  |
| `button.black.disabled` | - |  |
| `button.black.hover` | - |  |
| `button.black.pressed` | - |  |
| `button.disabled` | - |  |
| `button.green` | 5 5 5 5 |  |
| `button.green.disabled` | - |  |
| `button.green.hover` | - |  |
| `button.green.pressed` | - |  |
| `button.hover` | - |  |
| `button.pressed` | - |  |
| `button.red` | 5 5 5 5 |  |
| `button.red.disabled` | - |  |
| `button.red.hover` | - |  |
| `button.red.pressed` | - |  |
| `button.shiny` | 5 5 5 5 |  |
| `button.shiny.disabled` | - |  |
| `button.shiny.hover` | - |  |
| `button.shiny.pressed` | - |  |
| `button.thick` | 5 5 5 5 |  |
| `button.thick.disabled` | - |  |
| `button.thick.hover` | - |  |
| `button.thick.pressed` | - |  |
| `checkbox` | - |  |
| `checkbox.checked` | - |  |
| `field` | 6 6 6 6 |  |
| `radio` | - |  |
| `radio.checked` | - |  |
| `scrollbar.down` | - | more places |
| `scrollbar.down.hover` | - |  |
| `scrollbar.down.pressed` | - |  |
| `scrollbar.thumb.bottom` | - |  |
| `scrollbar.thumb.bottom.pressed` | - |  |
| `scrollbar.thumb.middle` | - | more places |
| `scrollbar.thumb.middle.hover` | - |  |
| `scrollbar.thumb.middle.pressed` | - |  |
| `scrollbar.thumb.top` | - |  |
| `scrollbar.thumb.top.pressed` | - |  |
| `scrollbar.track` | - | more places |
| `scrollbar.up` | - | more places |
| `scrollbar.up.hover` | - |  |
| `scrollbar.up.pressed` | - |  |
| `tab.hover.left` | - |  |
| `tab.hover.middle` | - |  |
| `tab.hover.right` | - |  |
| `tab.left` | - |  |
| `tab.middle` | - |  |
| `tab.right` | - |  |
| `tab.selected.left` | - |  |
| `tab.selected.middle` | - |  |
| `tab.selected.right` | - |  |
| `toolbar.icon.build-height` | - |  |
| `toolbar.icon.builders-club` | - |  |
| `toolbar.icon.camera` | - |  |
| `toolbar.icon.catalog` | - |  |
| `toolbar.icon.friend-search` | - |  |
| `toolbar.icon.friends` | - |  |
| `toolbar.icon.games` | - |  |
| `toolbar.icon.home` | - |  |
| `toolbar.icon.hotel-view` | - |  |
| `toolbar.icon.inventory` | - |  |
| `toolbar.icon.messenger` | - |  |
| `toolbar.icon.messenger.unread` | - |  |
| `toolbar.icon.messenger.unread.blink` | - |  |
| `toolbar.icon.mod-tools` | - |  |
| `toolbar.icon.navigator` | - |  |
| `toolbar.icon.progression` | - |  |
| `toolbar.icon.stories` | - |  |
| `toolbar.icon.wired` | - |  |
| `window.close` | - | more places |
| `window.close.hover` | - |  |
| `window.close.pressed` | - |  |
| `window.frame` | 33 10 10 10 | more places |
| `window.frame.base` | 33 10 10 10 | more places |
| `window.header` | 0 0 0 0 | more places |

### Part names (19)

Values of `data-volt-part`. Select these in theme CSS.

`button`, `chat-field`, `friend-bar`, `menu`, `menu-item`, `notification`, `part-failed`, `purse`, `room-tools`, `tab`, `theme-picker`, `toolbar`, `toolbar-item`, `window`, `window-close`, `window-content`, `window-header`, `window-tabs`, `window-title`

### Window names (130)

Values of `data-volt-window`. Select one window with `[data-volt-window="navigator"]`. A plugin window has its window id, such as `battlepass.main`. A name with `*` has a changing end: select it with `[data-volt-window^="poll-offer-"]`.

`achievements`, `air-chooser-*`, `alert`, `area-hide`, `avatar-editor`, `badge-leaderboard`, `bot-chat`, `breed-monster-plants-confirm`, `breed-pets-result`, `build-height`, `camera`, `camera-checkout`, `camera-editor`, `campaign-calendar`, `catalog`, `catalog-club-purchase-confirm`, `catalog-gift`, `catalog-purchase-confirm`, `chat-history`, `chat-widget-window`, `chest-preset`, `chest-upgrade`, `chest-wired-upgrade`, `collectibles-hub`, `collectibles-reward-box`, `confirm`, `cursed-dragon-adoption`, `custom-stack-height`, `daily-tasks`, `daily-tasks-unclaimed`, `doorbell`, `effectbox`, `floorplan-editor`, `floorplan-import-export`, `football-gate`, `friends`, `friends-category-manager`, `friends-list-room-invite`, `furni-gift`, `furniture-chest`, `furniture-chest-log`, `furniture-ecotron-box`, `furniture-exchange-credit`, `furniture-friend-furni`, `furniture-label-settings`, `furniture-mannequin`, `furniture-mystery-trophy`, `furniture-playlist-editor`, `furniture-recolor`, `furniture-spam-wall-post-it`, `furniture-stickie`, `furniture-wired-chest-reward`, `furniture-youtube-display`, `group-alert`, `group-created`, `group-creator`, `group-forum`, `group-information`, `group-invitation`, `group-manager`, `group-members`, `guide-tool`, `habbicon-hub`, `habbicon-purchase`, `habbopages`, `hc-center`, `help`, `image-position-editor`, `inventory`, `inventory-delete`, `marketplace-offer`, `messenger`, `mini-camera`, `mod-tools`, `mod-tools-alert`, `modal`, `monster-plant-seed-confirm`, `name-change`, `navigator`, `navigator-door-state`, `navigator-room-creator`, `navigator-room-info`, `navigator-room-link`, `persistent-messenger`, `pet-package`, `photo-viewer`, `plugin-status`, `poll-cancel-*`, `poll-offer-*`, `poll-question-*`, `purchasable-clothing-confirm`, `quest-completed`, `quest-details`, `quests`, `reward-track`, `reward-track-premium`, `room-dimmer`, `room-filter`, `room-promote-edit`, `room-settings`, `room-settings-confirm`, `room-toner`, `sanction-status`, `snowwar-exit-confirmation`, `snowwar-games-main`, `snowwar-leaderboard`, `targeted-offer`, `trax-editor`, `trophy`, `use-product-confirm`, `user-profile`, `user-settings`, `user-settings-*`, `variables-explorer`, `variables-explorer-bulk-delete`, `variables-explorer-holder`, `variables-explorer-holders`, `vault`, `wired`, `wired-array-inspector`, `wired-contract-editor`, `wired-creator-tools`, `wired-link`, `wired-link-connections`, `wired-message-editor`, `wired-monitor-error-info`, `wired-room-logs`, `wired-self-donation`, `wired-transaction-logs`, `wired-variable-fx-audience`

### Parts a theme can replace (44)

`core.achievements`, `core.avatar-editor`, `core.badge-leaderboard`, `core.camera`, `core.campaign`, `core.catalog`, `core.chat-history`, `core.collectibles-hub`, `core.collectibles-reward-box`, `core.cursed-dragon-adoption`, `core.daily-tasks`, `core.floorplan-editor`, `core.friends`, `core.game-center`, `core.group-forum`, `core.groups`, `core.guide-tool`, `core.habbicon-hub`, `core.habbo-pages`, `core.hc-center`, `core.help`, `core.hotel-view`, `core.install-prompt`, `core.inventory`, `core.mod-tools`, `core.navigator`, `core.navigator-windows`, `core.quest-completed`, `core.quests`, `core.reward-track`, `core.right-side`, `core.room`, `core.root`, `core.snow-war`, `core.toolbar`, `core.trax-editor`, `core.user-profile`, `core.user-settings`, `core.variables-explorer`, `core.vault`, `core.voltbubble-hidden`, `core.wired`, `core.wired-creator-tools`, `core.wired-transaction-logs`

### Named places (4)

`right-side.notifications`, `room.canvas`, `toolbar.chat-field`, `toolbar.friend-bar`
<!-- contract:end -->
