import type { KeptSwitch } from '@volt/interface';
import { createSignal } from 'solid-js';
import { keepChoice, readChoice } from './kept-choice.ts';

const ON = 'on';

export const createKeptSwitch = (key: string): KeptSwitch => {
  const [isOn, setIsOn] = createSignal(readChoice(key) === ON);
  return {
    isOn,
    turn: (isWanted) => {
      setIsOn(isWanted);
      keepChoice(key, isWanted ? ON : '');
    },
  };
};
