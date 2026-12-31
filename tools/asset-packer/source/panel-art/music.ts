import { cutThickButtons } from '../sheet-names.ts';
import { omitOffState } from '../skin-parts.ts';
import type { PanelArt } from './panel-art.ts';

const ROOM_BUNDLE = 'habbo-room-ui-com.hab';

export const MUSIC_ART: PanelArt = {
  fileName: 'music.css',
  bundle: 'habbo-window-manager-com.hab',
  parts: omitOffState([
    ...cutThickButtons('music-start-button', [0x22, 0xbb, 0x00]),
    ...cutThickButtons('music-stop-button', [0xcc, 0x00, 0x00]),
  ]),
  icons: [
    { name: 'music-disc-large', bundle: ROOM_BUNDLE, sheet: 'icon_cd_big' },
    { name: 'music-disc', bundle: ROOM_BUNDLE, sheet: 'icon_cd_small' },
    { name: 'music-notes', bundle: ROOM_BUNDLE, sheet: 'icon_notes_small' },
    { name: 'music-song', bundle: ROOM_BUNDLE, sheet: 'jb_icon_disc' },
    { name: 'music-composer', bundle: ROOM_BUNDLE, sheet: 'jb_icon_composer' },
    { name: 'music-play', bundle: ROOM_BUNDLE, sheet: 'icon_play' },
    { name: 'music-pause', bundle: ROOM_BUNDLE, sheet: 'icon_pause' },
    { name: 'music-load', bundle: ROOM_BUNDLE, sheet: 'icon_download' },
    { name: 'music-stop', bundle: ROOM_BUNDLE, sheet: 'icon_pause_large' },
    { name: 'music-add', bundle: ROOM_BUNDLE, sheet: 'icon_arrow' },
    { name: 'music-take-out', bundle: ROOM_BUNDLE, sheet: 'icon_arrow_left' },
    { name: 'video-next', sheet: 'icons_next' },
  ],
};
