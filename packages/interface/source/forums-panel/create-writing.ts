import type { Forums } from '@volt/world';
import { onCleanup } from 'solid-js';
import { type Confirmation, createConfirmation } from '../create-confirmation.ts';
import { MILLISECONDS_PER_SECOND } from '../milliseconds-per-second.ts';
import type { TextReader } from '../window-texts.tsx';

const SILENCE_NOTICE = 'The hotel did not accept this message.';

export interface Writing extends Pick<Confirmation, 'notice' | 'stage'> {
  readonly send: (sendMessage: () => void) => void;
}

export const createWriting = (forums: Forums, readText: TextReader, onSent: () => void): Writing => {
  const { ask, notice, send, settle, stage } = createConfirmation(SILENCE_NOTICE);
  const measurePause = (): number => Math.ceil((forums.nextPostAt - Date.now()) / MILLISECONDS_PER_SECOND);
  const describePause = (pause: number): string =>
    readText('groupforum.compose.post_cooldown', {
      time_remaining: readText('friendlytime.seconds', { amount: pause }),
    });
  onCleanup(
    forums.subscribe(() => {
      if (stage() !== 'waiting' || measurePause() <= 0) return;
      settle('');
      onSent();
    }),
  );
  return {
    notice,
    stage,
    send: (sendMessage) => {
      const pause = measurePause();
      if (pause > 0) ask(describePause(pause));
      else send(sendMessage);
    },
  };
};
