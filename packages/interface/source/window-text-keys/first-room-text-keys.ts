export const FIRST_ROOM_TEXT_KEYS = [
  'mod.chatdisclaimer',
  'navigator.embed.caption',
  'room.chathistory.button.text',
  'room.history.button.back.tooltip',
  'room.history.button.forward.tooltip',
  'room.history.button.tooltip',
  'room.like.button.text',
  'room.settings.button.text',
  'room.zoom.text',
  'room.zoom.zoom_in.tooltip',
  'room.zoom.zoom_out.tooltip',
  'toolbar.icon.tooltip.exitroom.home',
  'toolbar.icon.tooltip.exitroom.hotelview',
] as const;

export type FirstRoomTextKey = (typeof FIRST_ROOM_TEXT_KEYS)[number];
