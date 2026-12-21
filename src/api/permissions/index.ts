import { GetSessionDataManager } from '@volt/renderer';

export const Permission = {
    ModerationTool: 'moderation.tool',
    RoomOwnerAny: 'room.owner.any',
    RoomItemSaveBrandingItems: 'room.item_save_branding_items',
    Ambassador: 'ambassador',
    CampaignCalendarForce: 'campaign.calendar.force',
    CameraUse: 'camera.use',
    RoomDiceCloseAny: 'room.dice.close_any',
    NavigatorStaffPick: 'navigator.staff_pick',
    NavigatorCategoriesStaff: 'navigator.categories.staff',
    NavigatorEventsModerate: 'navigator.events.moderate',
    CatalogGiftStaff: 'catalog.gift.staff',
    CatalogSelfDonation: 'catalog.self_donation',
    RoomYoutubeControlAny: 'room.youtube.control_any'
} as const;

export type PermissionKey = (typeof Permission)[keyof typeof Permission];

export const HasPermission = (key: PermissionKey): boolean => GetSessionDataManager()?.getPermissionsSnapshot()?.get(key) === 1;
