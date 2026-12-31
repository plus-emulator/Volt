import type { Announcements, PlacementRefusal, Room, TransactionReward, WiredChests } from '@volt/world';
import { onCleanup } from 'solid-js';

interface RoomNewsSources {
  readonly announcements: Announcements;
  readonly room: Room;
  readonly chests: WiredChests;
  readonly openReward: (reward: TransactionReward) => void;
}

const PLACEMENT_KEYS: Readonly<Record<PlacementRefusal, string>> = {
  blocked: 'cant_set_item',
  petBlocked: 'pets.selected_tile_not_free',
  forbidden: 'cant_set_not_owner',
  limited: 'type_limit',
  petsForbidden: 'pets.forbidden_in_flat',
  petsLimited: 'max_pets',
};

export const announceRoomNews = ({ announcements, chests, openReward, room }: RoomNewsSources): void => {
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
      if (news.kind !== 'rewarded') {
        announcements.add({ kind: 'chestNews', news, onPress: undefined });
        return;
      }
      const open = (): void => openReward(news.reward);
      if (news.reward.isShownAtOnce) open();
      announcements.add({ kind: 'chestNews', news, onPress: open });
    }),
  );
};
