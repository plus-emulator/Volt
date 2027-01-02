import type { PluginApi } from '@volt/plugin-api';
import { type Accessor, createSignal } from 'solid-js';
import { type PickMessage, type StateMessage, tellPick } from './generated/messages.ts';
import { findOfferedLanguage } from './languages.ts';

const QUIET_MILLISECONDS = 300;
const ANSWER_MILLISECONDS = 3000;
const FIRST_PICK_KEY = 'pickedByItself';

const isTrue = (value: unknown): value is true => value === true;

export interface Choice {
  readonly state: Accessor<StateMessage | undefined>;
  readonly shown: Accessor<PickMessage | undefined>;
  readonly pick: (change: Partial<PickMessage>) => void;
  readonly pickFirst: (state: StateMessage) => string | undefined;
  readonly follow: (state: StateMessage) => void;
}

export const createChoice = ({ messages, storage, wait }: PluginApi): Choice => {
  const [state, setState] = createSignal<StateMessage>();
  const [picked, setPicked] = createSignal<PickMessage>();
  let latest: PickMessage | undefined;
  let stopWaiting: (() => void) | undefined;
  const choose = (pick: PickMessage | undefined): void => {
    latest = pick;
    setPicked(pick);
    stopWaiting?.();
  };
  const send = (pick: PickMessage): void => {
    messages.send(tellPick(pick));
    stopWaiting = wait(ANSWER_MILLISECONDS, () => choose(undefined));
  };
  const pick = (change: Partial<PickMessage>): void => {
    const known = latest ?? state();
    if (!known) return;
    const next = { language: known.language, chat: known.chat, ...change };
    choose(next);
    stopWaiting = wait(QUIET_MILLISECONDS, () => send(next));
  };
  return {
    state,
    shown: () => picked() ?? state(),
    pick,
    pickFirst: ({ chat, hotelLanguage, languages, picked: hasPicked }) => {
      if (hasPicked || storage.read(FIRST_PICK_KEY, isTrue)) return undefined;
      const language = findOfferedLanguage(languages, navigator.languages);
      if (!language || language === hotelLanguage) return undefined;
      storage.write(FIRST_PICK_KEY, true);
      send({ language, chat });
      return language;
    },
    follow: (next) => {
      setState(next);
      if (latest?.language === next.language && latest.chat === next.chat) choose(undefined);
    },
  };
};
