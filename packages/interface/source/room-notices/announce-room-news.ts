import type { Announcements, PlacementRefusal, Room } from '@volt/world';
import { onCleanup } from 'solid-js';
import type { WiredChestControls } from '../wired-chest-controls.ts';

interface RoomNewsSources {
  readonly announcements: Announcements;
  readonly room: Room;
  readonly wiredChests: WiredChestControls;
}

const PLACEMENT_KEYS: Readonly<Record<PlacementRefusal, string>> = {
  blocked: 'cant_set_item',
  petBlocked: 'pets.selected_tile_not_free',
  forbidden: 'cant_set_not_owner',
  limited: 'type_limit',
  petsForbidden: 'pets.forbidden_in_flat',
  petsLimited: 'max_pets',
};

export const announceRoomNews = ({ announcements, room, wiredChests }: RoomNewsSources): void => {
  const { chests, trading } = wiredChests;
  let knownNews = chests.content.news;
  onCleanup(
    room.subscribe((change) => {
      if (change.kind !== 'placementRefused') return;
      announcements.add({
        kind: 'message',
        topic: '',
        title: '',
        text: `room.error.${PLACEMENT_KEYS[change.reason]}`,
        linkUrl: '',
        linkTitle: '',
        isFading: true,
      });
    }),
  );
  onCleanup(
    chests.subscribe(() => {
      const { news } = chests.content;
      if (news === knownNews) return;
      knownNews = news;
      if (!news) return;
      if (news.kind === 'contractRefused') {
        announcements.add({ kind: 'contractRefused' });
        return;
      }
      if (news.kind === 'tradeCancelled') {
        announcements.add({ kind: 'refused', action: 'wiredTrading', reason: news.reason });
        return;
      }
      const onPress = news.kind === 'rewarded' ? () => trading.showReward(news.reward) : undefined;
      announcements.add({ kind: 'chestNews', news, onPress });
    }),
  );
};
