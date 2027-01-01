import type { PluginApi } from '@volt/plugin-api';

const LONG_PRESS_MILLISECONDS = 500;

export const createLongPress = ({ wait }: PluginApi, onLongPress: () => void) => {
  let stopWaiting: (() => void) | undefined;
  let isLong = false;
  return {
    isLong: (): boolean => isLong,
    start: ({ pointerType }: PointerEvent): void => {
      stopWaiting?.();
      isLong = false;
      if (pointerType !== 'touch') return;
      stopWaiting = wait(LONG_PRESS_MILLISECONDS, () => {
        isLong = true;
        onLongPress();
      });
    },
    stop: (): void => stopWaiting?.(),
  };
};
