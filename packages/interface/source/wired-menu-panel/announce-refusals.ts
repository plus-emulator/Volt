import type { WiredMenu, WiredMenuRefusal } from '@volt/world';
import { onCleanup } from 'solid-js';

export const announceRefusals = (menu: WiredMenu, announce: (reason: WiredMenuRefusal) => void): void => {
  let known = menu.content.refusal;
  onCleanup(
    menu.subscribe(() => {
      const { refusal } = menu.content;
      if (refusal && refusal !== known) announce(refusal.reason);
      known = refusal;
    }),
  );
};
