# The contract

The contract is the list of names that a theme uses. It has its own version. Inside one version, names are only added, so a theme keeps working in a Volt update with the same main contract version. A theme states the version it is made for in `contract` of `theme.json`.

The SDK has the same lists as files: `volt-plugin-sdk/contract/values.json`, `images.json`, `part-names.json`, `windows.json` and `parts.json`, and a schema for `theme.json`. The theme template takes them from there.

- **Values** are CSS variables on the page root. A theme sets them in `values`. Each one has a text that says where it shows. Some values are read only by a few windows, so a change shows only there. A theme can also set the values that plugins declare, such as `--battlepass-gold`.
- **Images** replace pictures of Volt in `images`. Each image is also a CSS variable on the page root, such as `--volt-image-window-frame`.
- **Part names** are the values of `data-volt-part` on the building blocks of Volt. Theme CSS selects them. `window-close` is the close button in the header of a window frame. `close` is the close button of a panel or tool without a window frame, such as the info panel in a room or the camera.
- **Window names** are the values of `data-volt-window` on each window. Theme CSS selects one window with them, for example `[data-volt-window="navigator"] [data-volt-part="window-header"]`.
- **Parts** are the ids that theme code can replace with `theme.parts.replace`. [Quick reference](quick-reference.md#parts-a-theme-replaces-most) says what the main parts hold.
- **Named places** are places that a part holds for another part. A theme part marks them with `Place`.

<!-- contract:start -->
Contract version: **1.2**. Written by `node scripts/check-plugin-docs.mjs --write` from the contract files of the SDK.

### Values (74)

Grouped by area. A theme can also set the values that plugins declare, such as `--battlepass-gold`.

#### Shared colours

Colours that many windows read. Start here: they change most of the look.

| Name | Standard value | Where it shows |
|---|---|---|
| `--habbo-blue` | `#418db0` | Blue of buttons, links and selected rows in the catalog, inventory and reward track. |
| `--habbo-blue-header` | `#0e3f52` | Dark blue of headers and title bands, for example in the catalog. |
| `--habbo-blue-header-border` | `#376275` | Border line of the dark blue headers. |
| `--habbo-close` | `#921911` | Red of the close button of windows. |
| `--habbo-danger` | `#a81a12` | Red of error and warning text. |
| `--habbo-frame-surface` | `#e9e9e1` | Background inside framed windows, such as achievements, inventory and daily tasks. |
| `--habbo-nav-border` | `#eceae0` | Background and border of the navigator. |
| `--habbo-panel` | `#f7f7f2` | Light panels inside windows, such as the catalog item box. |
| `--habbo-purse-credit` | `#d5af22` | Number of credits in the purse. |
| `--habbo-purse-diamond` | `#38caeb` | Number of diamonds in the purse. |
| `--habbo-purse-divider` | `#444444` | Lines between the rows of the purse. |
| `--habbo-purse-ducket` | `#d787d7` | Number of duckets in the purse. |
| `--habbo-purse-hc-text` | `#00c1c4` | Text of the Habbo Club days in the purse. |
| `--habbo-select` | `#63c5e9` | Background of a selected item, row or tab. |
| `--habbo-select-outer` | `#82d1ed` | Outer ring of a selected item. |
| `--habbo-success` | `#00800b` | Green of success text. |
| `--habbo-surface` | `#dfdfdf` | Background of plain windows and of the inventory. |
| `--habbo-surface-warm` | `#ecece4` | Warm background of the reward track. |
| `--habbo-tab` | `#b6bec5` | Background of a tab that is not selected. |
| `--habbo-text` | `#151515` | Main text colour in windows. |
| `--habbo-text-muted` | `#666666` | Grey text for hints and second lines. |

#### Windows

Windows with the plain title bar, which includes every plugin window. Windows with the image frame take their frame from the image `window.frame`.

| Name | Standard value | Where it shows |
|---|---|---|
| `--volt-card-border` | `#0f1b22` | Border of a window with the plain title bar. |
| `--volt-card-focus` | `#ffd95a` | Ring around a focused field or button. |
| `--volt-card-header` | `#347d93` | Title bar of a window with the plain title bar. |
| `--volt-card-radius` | `6px` | Corner radius of a window with the plain title bar. Windows with the image frame ignore it. |
| `--volt-card-surface` | `var(--habbo-surface, #dfdfdf)` | Background of a window with the plain title bar, and of the quest and achievement lists. |
| `--volt-card-tabs-background` | `#ffffff` | Background behind the tabs of a window. |
| `--volt-card-text` | `var(--habbo-text, #151515)` | Text in a window with the plain title bar, and in plugin windows. |
| `--volt-card-title` | `#ffffff` | Title text in the title bar. |

#### Toolbar and bars

The toolbar at the bottom and the bars over the room on a phone.

| Name | Standard value | Where it shows |
|---|---|---|
| `--volt-hud-strip` | `rgba(46, 45, 41, 0.78)` | Bars over the room on a phone, such as the chat bar. |
| `--volt-reward-track-text` | `#000000` | Text of the reward track tiers. |
| `--volt-toolbar-background` | `rgba(46, 45, 41, 0.6392156862745098)` | Background of the toolbar at the bottom. |

#### Catalog

The catalog window. Most of them read a shared colour, so set the shared colour first.

| Name | Standard value | Where it shows |
|---|---|---|
| `--catalog-builder-select` | `#ff8d00` | Selected item in the builders club warehouse. |
| `--catalog-builder-select-outer` | `#ffb53c` | Outer ring of the selected item in the builders club warehouse. |
| `--catalog-standard-bg` | `var(--habbo-frame-surface)` | Background of the catalog. |
| `--catalog-standard-blue` | `var(--habbo-blue)` | Blue of the catalog buttons and links. |
| `--catalog-standard-blue-dark` | `var(--habbo-blue-header)` | Dark blue of the catalog headers. |
| `--catalog-standard-border` | `#9d9d96` | Border of catalog boxes. |
| `--catalog-standard-border-dark` | `#6f6f6a` | Dark border of catalog boxes. |
| `--catalog-standard-muted` | `var(--habbo-text-muted)` | Grey text in the catalog. |
| `--catalog-standard-panel` | `var(--habbo-panel)` | Light panels in the catalog. |
| `--catalog-standard-select` | `var(--habbo-select)` | Selected page and item in the catalog. |
| `--catalog-standard-select-outer` | `var(--habbo-select-outer)` | Outer ring of the selected item in the catalog. |
| `--catalog-standard-text` | `#222222` | Text in the catalog. |

#### Inventory

The inventory window.

| Name | Standard value | Where it shows |
|---|---|---|
| `--inv-accent` | `var(--habbo-blue)` | Blue of buttons and selected tabs in the inventory. |
| `--inv-beige` | `var(--habbo-surface)` | Background of the item grid in the inventory. |
| `--inv-border` | `#0f1b22` | Border of the inventory boxes. |
| `--inv-empty-title` | `#dd0000` | Title of an empty inventory tab. |
| `--inv-line` | `#6b6f73` | Lines between the parts of the inventory. |
| `--inv-surface` | `var(--habbo-frame-surface)` | Background of the inventory. |

#### Navigator

The navigator window.

| Name | Standard value | Where it shows |
|---|---|---|
| `--navigator-air-header` | `#377998` | Header of a room list in the navigator. |
| `--navigator-air-name` | `#0f557b` | Room names in the navigator. |
| `--navigator-air-orange` | `#fba800` | Orange of the user count and highlights in the navigator. |
| `--navigator-air-row` | `#d6eeff` | Background of a room row. |
| `--navigator-air-row-alt` | `#ffffff` | Background of every second room row. |
| `--navigator-air-surface` | `var(--habbo-nav-border)` | Background of the navigator. |

#### Reward track

The reward track window (rta: reward track AIR).

| Name | Standard value | Where it shows |
|---|---|---|
| `--rta-bg` | `var(--habbo-surface-warm)` | Background of the reward track. |
| `--rta-blue` | `var(--habbo-blue)` | Blue of buttons and links in the reward track. |
| `--rta-blue-dark` | `var(--habbo-blue-header)` | Dark blue of headers in the reward track. |
| `--rta-blue-light` | `#dcecf5` | Light blue of highlighted rows in the reward track. |
| `--rta-border` | `#9d9d96` | Border of reward track boxes. |
| `--rta-border-dark` | `#5f5f59` | Dark border of reward track boxes. |
| `--rta-danger` | `#b83b32` | Red of warnings in the reward track. |
| `--rta-green` | `#1a7f2c` | Green of claimed rewards and progress in the reward track. |
| `--rta-muted` | `#60605a` | Grey text in the reward track. |
| `--rta-panel` | `var(--habbo-panel)` | Panels in the reward track. |
| `--rta-panel-alt` | `#e9e9df` | Second panel colour in the reward track. |
| `--rta-panel-top` | `#fffdf5` | Top panel of the reward track. |
| `--rta-premium` | `#6b3fa0` | Purple of the premium track. |
| `--rta-premium-light` | `#ece1f6` | Light purple of the premium track. |
| `--rta-text` | `#20201d` | Text in the reward track. |

#### Floor plan editor

The floor plan editor.

| Name | Standard value | Where it shows |
|---|---|---|
| `--fp-text` | `#2b2b2b` | Text in the floor plan editor. |

#### Notices

The command search of the notices.

| Name | Standard value | Where it shows |
|---|---|---|
| `--notification-command-search-bg` | `#fff` | Background of the command search. |
| `--notification-command-search-border` | `#a8a8a8` | Border of the command search. |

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

### Part names (20)

Values of `data-volt-part`. Select these in theme CSS.

`button`, `chat-field`, `close`, `friend-bar`, `menu`, `menu-item`, `notification`, `part-failed`, `purse`, `room-tools`, `tab`, `theme-picker`, `toolbar`, `toolbar-item`, `window`, `window-close`, `window-content`, `window-header`, `window-tabs`, `window-title`

### Window names (130)

Values of `data-volt-window`. Select one window with `[data-volt-window="navigator"]`. A plugin window has its window id, such as `battlepass.main`. A name with `*` has a changing end: select it with `[data-volt-window^="poll-offer-"]`.

`achievements`, `air-chooser-*`, `alert`, `area-hide`, `avatar-editor`, `badge-leaderboard`, `bot-chat`, `breed-monster-plants-confirm`, `breed-pets-result`, `build-height`, `camera`, `camera-checkout`, `camera-editor`, `campaign-calendar`, `catalog`, `catalog-club-purchase-confirm`, `catalog-gift`, `catalog-purchase-confirm`, `chat-history`, `chat-widget-window`, `chest-preset`, `chest-upgrade`, `chest-wired-upgrade`, `collectibles-hub`, `collectibles-reward-box`, `confirm`, `cursed-dragon-adoption`, `custom-stack-height`, `daily-tasks`, `daily-tasks-unclaimed`, `doorbell`, `effectbox`, `floorplan-editor`, `floorplan-import-export`, `football-gate`, `friends`, `friends-category-manager`, `friends-list-room-invite`, `furni-gift`, `furniture-chest`, `furniture-chest-log`, `furniture-ecotron-box`, `furniture-exchange-credit`, `furniture-friend-furni`, `furniture-label-settings`, `furniture-mannequin`, `furniture-mystery-trophy`, `furniture-playlist-editor`, `furniture-recolor`, `furniture-spam-wall-post-it`, `furniture-stickie`, `furniture-wired-chest-reward`, `furniture-youtube-display`, `group-alert`, `group-created`, `group-creator`, `group-forum`, `group-information`, `group-invitation`, `group-manager`, `group-members`, `guide-tool`, `habbicon-hub`, `habbicon-purchase`, `habbopages`, `hc-center`, `help`, `image-position-editor`, `inventory`, `inventory-delete`, `marketplace-offer`, `messenger`, `mini-camera`, `mod-tools`, `mod-tools-alert`, `modal`, `monster-plant-seed-confirm`, `name-change`, `navigator`, `navigator-door-state`, `navigator-room-creator`, `navigator-room-info`, `navigator-room-link`, `persistent-messenger`, `pet-package`, `photo-viewer`, `plugin-status`, `poll-cancel-*`, `poll-offer-*`, `poll-question-*`, `purchasable-clothing-confirm`, `quest-completed`, `quest-details`, `quests`, `reward-track`, `reward-track-premium`, `room-dimmer`, `room-filter`, `room-promote-edit`, `room-settings`, `room-settings-confirm`, `room-toner`, `sanction-status`, `snowwar-exit-confirmation`, `snowwar-games-main`, `snowwar-leaderboard`, `targeted-offer`, `trax-editor`, `trophy`, `use-product-confirm`, `user-profile`, `user-settings`, `user-settings-*`, `variables-explorer`, `variables-explorer-bulk-delete`, `variables-explorer-holder`, `variables-explorer-holders`, `vault`, `wired`, `wired-array-inspector`, `wired-contract-editor`, `wired-creator-tools`, `wired-link`, `wired-link-connections`, `wired-message-editor`, `wired-monitor-error-info`, `wired-room-logs`, `wired-self-donation`, `wired-transaction-logs`, `wired-variable-fx-audience`

### Parts a theme can replace (46)

`core.achievements`, `core.avatar-editor`, `core.badge-leaderboard`, `core.camera`, `core.campaign`, `core.catalog`, `core.chat-history`, `core.collectibles-hub`, `core.collectibles-reward-box`, `core.cursed-dragon-adoption`, `core.daily-tasks`, `core.floorplan-editor`, `core.friends`, `core.game-center`, `core.group-forum`, `core.groups`, `core.guide-tool`, `core.habbicon-hub`, `core.habbo-pages`, `core.hc-center`, `core.help`, `core.hotel-view`, `core.infostand`, `core.install-prompt`, `core.inventory`, `core.mod-tools`, `core.navigator`, `core.navigator-windows`, `core.purse`, `core.quest-completed`, `core.quests`, `core.reward-track`, `core.right-side`, `core.room`, `core.root`, `core.snow-war`, `core.toolbar`, `core.trax-editor`, `core.user-profile`, `core.user-settings`, `core.variables-explorer`, `core.vault`, `core.voltbubble-hidden`, `core.wired`, `core.wired-creator-tools`, `core.wired-transaction-logs`

### Named places (4)

`right-side.notifications`, `room.canvas`, `toolbar.chat-field`, `toolbar.friend-bar`
<!-- contract:end -->
