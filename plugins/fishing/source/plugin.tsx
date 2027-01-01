import type { Plugin, PluginApi } from '@volt/plugin-api';
import { createEffect, untrack } from 'solid-js';
import { BucketPanel } from './bucket-panel/bucket-panel.tsx';
import { CatchCard } from './catch-card/catch-card.tsx';
import { ClickShield } from './click-shield/click-shield.tsx';
import { FightScene } from './fight-scene/fight-scene.tsx';
import { createFishBucket, type FishBucket } from './fish-bucket.ts';
import { createFishPainter, type FishPainter } from './fish-painter.ts';
import { hasTakenKey } from './fishing-keys.ts';
import { FishingLine } from './fishing-line.ts';
import { LinePrompt } from './line-prompt/line-prompt.tsx';
import { playLineSounds } from './play-line-sounds.ts';
import { showAnglers } from './show-anglers.tsx';
import './fishing-colors.css';

interface OwnLine {
  readonly line: FishingLine;
  readonly findFish: FishBucket['findFish'];
  readonly painter: FishPainter;
  readonly onOpenBucket: () => void;
}

const showOwnLine = (hotel: PluginApi, { findFish, line, onOpenBucket, painter }: OwnLine): void => {
  const { addAvatarPart, addPart, handleKeys, locateFile, notices, state, text } = hotel;

  createEffect(line.state, (current) => {
    const playerId = untrack(() => state.player()?.id ?? 0);
    if (current.phase === 'fighting') {
      const { fight } = current;
      const removals = [
        addPart('room', { id: 'shield', component: ClickShield }),
        addAvatarPart({
          id: 'fight',
          playerId,
          isKeptInView: true,
          component: () => (
            <FightScene fight={fight} painter={painter} text={text} onEnd={(isCaught) => void line.land(isCaught)} />
          ),
        }),
      ];
      return () => {
        for (const remove of removals) remove();
      };
    }
    if (current.phase !== 'caught') return undefined;
    const { landed } = current;
    const fish = findFish(landed.fishId);
    if (!fish) return undefined;
    notices.show(text('caught', { name: fish.name }), locateFile('img/icon.png'), onOpenBucket);
    return addAvatarPart({
      id: 'catch',
      playerId,
      isKeptInView: true,
      component: () => <CatchCard fish={fish} landed={landed} hotel={hotel} painter={painter} />,
    });
  });

  createEffect(
    () => 'cast' in line.state(),
    (hasLineOut) => (hasLineOut ? handleKeys((event) => hasTakenKey(event, line)) : undefined),
  );
};

export const plugin: Plugin = {
  activate: (hotel) => {
    const { addButton, addPanel, addPart, state, text } = hotel;
    const painter = createFishPainter(hotel);
    const bucket = createFishBucket(hotel);
    const line = new FishingLine(hotel);
    const panel = addPanel({
      id: 'bucket',
      title: text('bucket'),
      component: () => <BucketPanel bucket={bucket} hotel={hotel} painter={painter} />,
    });
    addButton('avatar', {
      id: 'bucket',
      title: text('bucket'),
      isVisible: ({ accountId, kind }) => kind === 'player' && accountId === state.player()?.id,
      onPress: panel.open,
    });
    addPart('chatBar', {
      id: 'line',
      component: () => <LinePrompt line={line} hotel={hotel} onOpenBucket={panel.open} />,
    });
    hotel.links.handle('bucket', panel.open);
    playLineSounds(hotel, line);
    showOwnLine(hotel, { line, findFish: bucket.findFish, painter, onOpenBucket: panel.open });
    showAnglers(hotel, bucket.findFish, painter);
  },
};
