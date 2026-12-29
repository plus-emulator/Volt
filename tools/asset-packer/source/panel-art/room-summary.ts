import type { PanelArt } from './panel-art.ts';

const NAVIGATOR_BUNDLE = 'habbo-navigator-com.hab';

export const ROOM_SUMMARY_ART: PanelArt = {
  fileName: 'room-summary.css',
  bundle: 'habbo-window-manager-com.hab',
  icons: [
    { name: 'room-without-picture', sheet: 'newnavigator_default_room' },
    { name: 'room-camera', sheet: 'roomtools_camera' },
    { name: 'room-alarm', sheet: 'icons_panic' },
    { name: 'room-home', bundle: NAVIGATOR_BUNDLE, sheet: 'make_home_png' },
    { name: 'room-home-chosen', bundle: NAVIGATOR_BUNDLE, sheet: 'home_png' },
    { name: 'room-favourite', bundle: NAVIGATOR_BUNDLE, sheet: 'make_favourite_png' },
    { name: 'room-favourite-chosen', bundle: NAVIGATOR_BUNDLE, sheet: 'favourite_png' },
    { name: 'room-praise', bundle: NAVIGATOR_BUNDLE, sheet: 'thumb_up_png' },
    { name: 'room-rights', bundle: NAVIGATOR_BUNDLE, sheet: 'remove_rights_png' },
  ],
};
