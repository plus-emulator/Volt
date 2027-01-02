import type { PluginApi } from '@volt/plugin-api';
import { createMemo, createSignal } from 'solid-js';
import { findMoments, isSameMoments } from './find-moments.ts';
import { type Moment, type StateMessage, stateMessage } from './generated/messages.ts';
import { createSceneChoices } from './scene-choices.ts';

export const createScene = ({ messages, storage }: Pick<PluginApi, 'messages' | 'storage'>) => {
  const choices = createSceneChoices(storage);
  const [state, setState] = createSignal<StateMessage>();
  const [time, setTime] = createSignal(Date.now());
  const [missingPictures, setMissingPictures] = createSignal<ReadonlySet<Moment>>(new Set());

  const canChooseLook = (): boolean => state()?.enabled === true && state()?.canTurnOff === true;
  const isInteractive = (): boolean => state()?.enabled === true && (!canChooseLook() || choices.hasChosenScene());
  const moments = createMemo(
    () => {
      const hotelState = state();
      return hotelState && findMoments(hotelState, choices.moment(), time());
    },
    { equals: isSameMoments },
  );
  const shownMoments = () => {
    const found = moments();
    return isInteractive() && found && !missingPictures().has(found.current) ? found : undefined;
  };

  messages.listen(stateMessage, (hotelState) => {
    setTime(Date.now());
    setState(hotelState);
  });

  return {
    choices,
    state,
    canChooseLook,
    isInteractive,
    shownMoments,
    readClock: () => void setTime(Date.now()),
    noteMissingPicture: (moment: Moment) => void setMissingPictures((known) => new Set([...known, moment])),
  };
};

export type Scene = ReturnType<typeof createScene>;
