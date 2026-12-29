import type { PanelArt } from './panel-art.ts';

const WINDOW_SHEET = 'habbo_skin_ubuntu_png';

export const NAVIGATOR_ART: PanelArt = {
  fileName: 'navigator.css',
  bundle: 'habbo-window-manager-com.hab',
  icons: [
    { name: 'create-room', sheet: 'newnavigator_create_room' },
    { name: 'random-room', sheet: 'newnavigator_random_room' },
    { name: 'promote-room', sheet: 'newnavigator_promote_room' },
    { name: 'room-without-picture', sheet: 'newnavigator_default_room' },
    { name: 'show-pictures', sheet: 'newnavigator_nav_view_thumbs' },
    { name: 'show-list', sheet: 'newnavigator_nav_view_row' },
    { name: 'more-rooms', sheet: 'newnavigator_button_category_show_more' },
    { name: 'fewer-rooms', sheet: 'newnavigator_nav_view_mini' },
    { name: 'save-search', sheet: 'newnavigator_button_quicklink_add' },
    { name: 'forget-search', sheet: 'newnavigator_button_quicklink_remove' },
    { name: 'panel-help', sheet: WINDOW_SHEET, region: [140, 39, 19, 20] },
    { name: 'panel-help-hovered', sheet: WINDOW_SHEET, region: [200, 39, 19, 20] },
    { name: 'panel-help-pressed', sheet: WINDOW_SHEET, region: [170, 39, 19, 20] },
    { name: 'room-settings', sheet: 'newnavigator_room_settings_icon' },
    { name: 'room-event', sheet: 'newnavigator_event_icon' },
    { name: 'search-again', sheet: 'newnavigator_refresh_search_icon' },
  ],
};
