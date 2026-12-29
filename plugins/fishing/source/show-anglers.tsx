import type { PluginApi } from '@volt/plugin-api';
import { createEffect } from 'solid-js';
import { AnglerSign } from './angler-sign/angler-sign.tsx';
import type { FishBucket } from './fish-bucket.ts';
import type { FishPainter } from './fish-painter.ts';
import { CAUGHT_MILLISECONDS } from './fishing-line.ts';
import { type AnglerPhase, anglerMessage } from './generated/messages.ts';

const FADES: Partial<Record<AnglerPhase, number>> = { Caught: CAUGHT_MILLISECONDS, Escaped: 2500 };
const SHOWN_BY_OWN_LINE: ReadonlySet<AnglerPhase> = new Set(['Fighting', 'Caught']);

export const showAnglers = (hotel: PluginApi, findFish: FishBucket['findFish'], painter: FishPainter): void => {
  const { addAvatarPart, messages, state, text, wait } = hotel;
  const removalsByPlayer = new Map<number, () => void>();

  messages.listen(anglerMessage, (angler) => {
    const { fishId, phase, player } = angler;
    removalsByPlayer.get(player)?.();
    removalsByPlayer.delete(player);
    if (phase === 'None' || (player === state.player()?.id && SHOWN_BY_OWN_LINE.has(phase))) return;
    const remove = addAvatarPart({
      id: `angler-${player}`,
      playerId: player,
      component: () => <AnglerSign angler={angler} fish={findFish(fishId)} painter={painter} text={text} />,
    });
    removalsByPlayer.set(player, remove);
    const fade = FADES[phase];
    if (fade) wait(fade, remove);
  });

  createEffect(
    () => state.visit().phase === 'inside',
    (isInside) => {
      if (isInside) return;
      for (const remove of removalsByPlayer.values()) remove();
      removalsByPlayer.clear();
    },
  );
};
