import { cutThickButtons } from '../sheet-names.ts';
import { omitOffState } from '../skin-parts.ts';
import type { PanelArt } from './panel-art.ts';

export const FORUMS_ART: PanelArt = {
  fileName: 'forums.css',
  bundle: 'habbo-window-manager-com.hab',
  parts: [
    { name: 'forum-list', sheet: 'habbo_skin_ubuntu_png', region: [10, 190, 25, 22], slices: [6, 6, 7, 6] },
    ...omitOffState(cutThickButtons('forum-button', [0xdd, 0xdd, 0xdd])),
    ...cutThickButtons('forum-main-button', [0x0a, 0x9b, 0xc5]),
    ...cutThickButtons('forum-page-button', [0xff, 0xff, 0xff]).filter(({ name }) => name.endsWith('-off')),
  ],
  icons: [
    { name: 'forum-list-active', sheet: 'forum_forum_list0' },
    { name: 'forum-list-popular', sheet: 'forum_forum_list1' },
    { name: 'forum-list-own', sheet: 'forum_forum_list2' },
    { name: 'thread-locked', sheet: 'forum_forum_locked' },
    { name: 'thread-unlocked', sheet: 'forum_forum_unlocked' },
    { name: 'thread-pinned', sheet: 'forum_forum_pinned' },
    { name: 'thread-unpinned', sheet: 'forum_forum_unpinned' },
    { name: 'message-hide', sheet: 'forum_forum_hide' },
    { name: 'message-restore', sheet: 'forum_forum_unhide' },
    { name: 'message-report', sheet: 'forum_forum_report' },
    { name: 'message-quote', sheet: 'forum_reply' },
  ],
};
