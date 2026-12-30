import type { SkinPart, SkinTint } from '../skin-parts.ts';
import type { PanelArt } from './panel-art.ts';

const BUTTON_STATES = [
  { suffix: '', region: [32, 50, 11, 24] },
  { suffix: '-hovered', region: [44, 50, 12, 24] },
  { suffix: '-pressed', region: [57, 50, 11, 24] },
  { suffix: '-off', region: [69, 50, 11, 24] },
] as const;
const tint = (...color: SkinTint['color']): SkinTint => ({ color, rows: Number.POSITIVE_INFINITY });
const listButtonParts = (name: string, color: SkinTint): readonly SkinPart[] =>
  BUTTON_STATES.map(({ region, suffix }) => ({
    name: `${name}${suffix}`,
    sheet: 'habbo_blue_skin_png',
    region,
    slices: [5],
    tint: color,
  }));

export const FORUMS_ART: PanelArt = {
  fileName: 'forums.css',
  bundle: 'habbo-window-manager-com.hab',
  parts: [
    { name: 'forum-list', sheet: 'habbo_skin_ubuntu_png', region: [10, 190, 25, 22], slices: [6, 6, 7, 6] },
    ...listButtonParts('forum-button', tint(0xdd, 0xdd, 0xdd)).slice(0, -1),
    ...listButtonParts('forum-main-button', tint(0x0a, 0x9b, 0xc5)),
    ...listButtonParts('forum-page-button', tint(0xff, 0xff, 0xff)).slice(-1),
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
