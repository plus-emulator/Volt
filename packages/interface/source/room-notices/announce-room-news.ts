import type { PlacementRefusal, TransactionReward } from '@volt/world';
import { onCleanup } from 'solid-js';
import type { AnnouncementControls } from '../announcement-controls.ts';
import type { PreferenceControls } from '../preference-controls.ts';
import type { RoomControls } from '../room-controls.ts';
import { announcePlayTest } from './announce-play-test.ts';

interface RoomNewsSources extends Pick<RoomControls, 'room' | 'wiredChests'> {
  readonly announcements: AnnouncementControls;
  readonly preferences: PreferenceControls;
}

const PLACEMENT_KEYS: Readonly<Record<PlacementRefusal, string>> = {
  blocked: 'cant_set_item',
  petBlocked: 'pets.selected_tile_not_free',
  forbidden: 'cant_set_not_owner',
  limited: 'type_limit',
  petsForbidden: 'pets.forbidden_in_flat',
  petsLimited: 'max_pets',
};

export const announceRoomNews = (sources: RoomNewsSources, openReward: (reward: TransactionReward) => void): void => {
  const { room } = sources;
  const { announcements } = sources.announcements;
  const { chests } = sources.wiredChests;
  announcePlayTest(announcements, sources.preferences.preferences);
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
