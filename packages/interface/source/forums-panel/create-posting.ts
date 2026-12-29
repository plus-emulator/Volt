import type { Forums } from '@volt/world';
import { onCleanup } from 'solid-js';
import { type Confirmation, createConfirmation } from '../create-confirmation.ts';

const MILLISECONDS_PER_SECOND = 1000;
const SILENCE_NOTICE = 'The hotel did not accept this message.';

export interface Posting extends Pick<Confirmation, 'notice' | 'stage'> {
  readonly post: (sendPost: () => void) => void;
}

export const createPosting = (forums: Forums, onPosted: () => void): Posting => {
  const { ask, notice, send, settle, stage } = createConfirmation(SILENCE_NOTICE);
  const measurePause = (): number => Math.ceil((forums.nextPostAt - Date.now()) / MILLISECONDS_PER_SECOND);
  onCleanup(
    forums.subscribe(() => {
      if (stage() !== 'waiting' || measurePause() <= 0) return;
      settle('');
      onPosted();
    }),
  );
  return {
    notice,
    stage,
    post: (sendPost) => {
      const pause = measurePause();
      if (pause > 0) ask(`You can write again in ${pause} seconds.`);
      else send(sendPost);
    },
  };
};
