import type { PanelArt } from './panel-art.ts';

export const PEOPLE_ART: PanelArt = {
  fileName: 'people.css',
  bundle: 'habbo-window-manager-com.hab',
  icons: [
    { name: 'profile-rooms', sheet: 'extended_profile_rooms' },
    { name: 'profile-badges', sheet: 'badge_rarity_badges_emblem' },
    { name: 'profile-level', sheet: 'extended_profile_icon_level' },
    { name: 'conversation-caution', sheet: 'messenger_caution' },
    { name: 'conversation-invitation', sheet: 'messenger_notification_icon' },
    { name: 'conversation-close', sheet: 'messenger_minimize_button' },
    { name: 'conversation-habbicons', sheet: 'habbicons_habbicons_dm' },
    { name: 'profile-favourite', sheet: 'extended_profile_make_favourite' },
    { name: 'profile-favourite-chosen', sheet: 'extended_profile_clear_favourite' },
    { name: 'profile-group-rooms', sheet: 'newnavigator_group_base_icon' },
    { name: 'group-list-owned', sheet: 'newnavigator_icon_group_owner' },
    { name: 'group-list-administered', sheet: 'newnavigator_icon_group_admin' },
  ],
};
