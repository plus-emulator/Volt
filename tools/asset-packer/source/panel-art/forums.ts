import type { PanelArt } from './panel-art.ts';

export const FORUMS_ART: PanelArt = {
  fileName: 'forums.css',
  bundle: 'habbo-window-manager-com.hab',
  icons: [
    { name: 'thread-locked', sheet: 'forum_forum_locked' },
    { name: 'thread-pinned', sheet: 'forum_forum_pinned' },
    { name: 'message-hide', sheet: 'forum_forum_hide' },
    { name: 'message-restore', sheet: 'forum_forum_unhide' },
    { name: 'message-report', sheet: 'forum_forum_report' },
    { name: 'message-quote', sheet: 'forum_reply' },
  ],
};
