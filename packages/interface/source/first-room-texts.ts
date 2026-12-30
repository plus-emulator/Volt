import { type Accessor, createContext, useContext } from 'solid-js';
import type { FirstRoomTextKey } from './window-text-keys/first-room-text-keys.ts';
import type { WindowTexts } from './window-text-provider.tsx';

export const FirstRoomTexts = createContext<Accessor<WindowTexts | undefined>>(() => undefined);

export const useFirstRoomTexts = (): ((key: FirstRoomTextKey) => string) => {
  const texts = useContext(FirstRoomTexts);
  return (key) => {
    const loaded = texts();
    return loaded ? (loaded.get(key) ?? key) : '';
  };
};
