import type { PanelArt } from './panel-art.ts';

export const GROUPS_ART: PanelArt = {
  fileName: 'groups.css',
  bundle: 'habbo-window-manager-com.hab',
  icons: [
    { name: 'group-list-popular', sheet: 'group_groups_trending_icon' },
    { name: 'group-list-newest', sheet: 'group_groups_new_icon' },
    { name: 'group-list-joined', sheet: 'group_groups_small_icon' },
    { name: 'group-list-invitations', sheet: 'group_groups_invites_icon' },
    { name: 'group-list-forums', sheet: 'forum_forum_small_icon' },
    { name: 'group-list-founding', sheet: 'wired_add' },
    { name: 'group-settings', sheet: 'group_groups_settings_icon' },
    { name: 'group-list-pattern', sheet: 'group_groups_header_pattern' },
  ],
};

export const GROUP_PAGE_ART: PanelArt = {
  fileName: 'group-page.css',
  bundle: 'habbo-window-manager-com.hab',
  icons: [{ name: 'group-page-pattern', sheet: 'group_groups_details_header_pattern' }],
};
