import type { WiredMenu } from '@volt/world';
import { onCleanup } from 'solid-js';

export const announceRefusals = (
  menu: WiredMenu,
  announce: (refusal: NonNullable<WiredMenu['content']['refusal']>) => void,
): void => {
  let known = menu.content.refusal;
  onCleanup(
    menu.subscribe(() => {
      const { refusal } = menu.content;
      if (refusal && refusal !== known) announce(refusal);
      known = refusal;
    }),
  );
};
