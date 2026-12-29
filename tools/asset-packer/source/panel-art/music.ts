import type { PanelArt } from './panel-art.ts';

export const MUSIC_ART: PanelArt = {
  fileName: 'music.css',
  bundle: 'habbo-room-ui-com.hab',
  icons: [
    { name: 'music-disc-large', sheet: 'icon_cd_big' },
    { name: 'music-disc', sheet: 'icon_cd_small' },
    { name: 'music-song', sheet: 'jb_icon_disc' },
    { name: 'music-composer', sheet: 'jb_icon_composer' },
    { name: 'music-play', sheet: 'icon_play' },
    { name: 'music-stop', sheet: 'icon_pause_large' },
    { name: 'music-take-out', sheet: 'icon_arrow_left' },
    { name: 'video-next', bundle: 'habbo-window-manager-com.hab', sheet: 'icons_next' },
  ],
};
