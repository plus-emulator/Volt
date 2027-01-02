import { BUBBLE_WIDTHS, CHAT_SPEEDS, KEYBOARD_LAYOUTS, ONLINE_NOTICES, type Preferences } from '@volt/world';
import { createApplier } from './packet-appliers.ts';

const LINE_BY_LINE = 1;

export const applyPreferencesPacket = createApplier<Preferences>({
  preferencesListed: (preferences, packet) => {
    const { furnitureVolume, hotelVolume, isIgnoringInvitations, musicVolume, onlineNotice, wiredVolume } = packet;
    preferences.changeVolumes({
      hotel: hotelVolume,
      furniture: furnitureVolume,
      music: musicVolume,
      wired: wiredVolume < 0 ? furnitureVolume : wiredVolume,
    });
    preferences.changeInterfaceFlags(packet.interfaceFlags);
    preferences.keepCameraStill(packet.isCameraStill);
    preferences.ignoreInvitations(isIgnoringInvitations);
    preferences.chooseOnlineNotice(ONLINE_NOTICES[onlineNotice] ?? 'everyone');
    preferences.chooseKeyboardLayout(KEYBOARD_LAYOUTS[packet.keyboardLayout] ?? 'qwerty');
    preferences.changeChatDisplay({
      bubbleWidth: BUBBLE_WIDTHS[packet.bubbleWidth] ?? 'normal',
      isLineByLine: packet.chatMode === LINE_BY_LINE,
      speed: CHAT_SPEEDS[packet.scrollSpeed] ?? 'normal',
      textSize: packet.chatSize,
    });
    preferences.changeWired({ ...packet, reservedNumber: packet.reservedWiredNumber });
  },
  bubbleStylesAllowed: (preferences, { styleIds }) => preferences.allowBubbleStyles(styleIds),
});
