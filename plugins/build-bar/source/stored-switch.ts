import { isTrueOrFalse, type PluginStorage } from '@volt/plugin-api';
import { type Accessor, createSignal } from 'solid-js';

interface StoredSwitch {
  readonly isOn: Accessor<boolean>;
  readonly toggle: () => void;
}

export const createStoredSwitch = (storage: PluginStorage, key: string): StoredSwitch => {
  const [isOn, setIsOn] = createSignal(storage.read(key, isTrueOrFalse) ?? true);
  return {
    isOn,
    toggle: () => {
      const isNowOn = !isOn();
      setIsOn(isNowOn);
      storage.write(key, isNowOn);
    },
  };
};
