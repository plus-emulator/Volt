import type { LampSettings, PluginApi } from '@volt/plugin-api';
import { createEffect, createMemo, createSignal, type Accessor } from 'solid-js';
import { askLamps, type LampsAnswer } from './generated/messages.ts';

const GATHERING_MILLISECONDS = 250;
const RETRY_MILLISECONDS = 10_000;
const FULL_PERCENTAGE = 100;

const readSettings = ({ brightness, lamps, reach, reversedLamps, roomDim }: LampsAnswer): LampSettings => ({
  lampTypes: new Set(lamps),
  reversedLampTypes: new Set(reversedLamps),
  brightness: brightness / FULL_PERCENTAGE,
  reach,
  dimming: roomDim / FULL_PERCENTAGE,
});

export const findLamps = ({ messages, state, wait, watchRoom }: PluginApi): Accessor<LampSettings | undefined> => {
  const [settings, setSettings] = createSignal<LampSettings>();
  const visitedRoomId = createMemo(() => state.visit().roomId);
  const knownTypes = new Set<number>();
  let stopWaiting: (() => void) | undefined;

  const askSoon = (milliseconds: number): void => {
    stopWaiting ??= wait(milliseconds, () => void ask());
  };

  const ask = async (): Promise<void> => {
    const { roomId } = state.visit();
    stopWaiting = undefined;
    const answer = await messages.ask(askLamps());
    if (roomId !== state.visit().roomId) return;
    if (answer?.room === roomId) setSettings(readSettings(answer));
    else askSoon(RETRY_MILLISECONDS);
  };

  createEffect(visitedRoomId, () => {
    knownTypes.clear();
    setSettings(undefined);
  });
  watchRoom('floorFurniture', {
    onChange: ({ typeId }) => {
      if (knownTypes.has(typeId)) return;
      knownTypes.add(typeId);
      askSoon(GATHERING_MILLISECONDS);
    },
  });
  return settings;
};
