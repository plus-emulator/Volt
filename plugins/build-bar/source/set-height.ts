import { isNumber, isRecordOf, isTrueOrFalse, type PluginStorage } from '@volt/plugin-api';
import { type Accessor, createSignal } from 'solid-js';

interface SetHeight {
  readonly isOn: boolean;
  readonly height: number;
}

export interface HeightChoice {
  readonly choice: Accessor<SetHeight>;
  readonly change: (choice: SetHeight) => void;
}

const HIGHEST = 40;
const STORAGE_KEY = 'height';
const isSetHeight = isRecordOf<SetHeight>({ isOn: isTrueOrFalse, height: isNumber });

export const createHeightChoice = (storage: PluginStorage): HeightChoice => {
  const [choice, setChoice] = createSignal(storage.read(STORAGE_KEY, isSetHeight) ?? { isOn: false, height: 0 });
  return {
    choice,
    change: ({ height, isOn }) => {
      const possibleHeight = Math.min(HIGHEST, Math.max(0, height));
      const possibleChoice = { isOn, height: Math.round(possibleHeight * 100) / 100 };
      setChoice(possibleChoice);
      storage.write(STORAGE_KEY, possibleChoice);
    },
  };
};
