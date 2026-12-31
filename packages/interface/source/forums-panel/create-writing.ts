import type { Forums, ForumThread } from '@volt/world';
import { createEffect, createSignal } from 'solid-js';
import { createConfirmation } from '../create-confirmation.ts';
import { createCountdown } from '../create-countdown.ts';
import { followSource } from '../follow-source.ts';
import { useWindowTexts } from '../window-texts.tsx';

const SILENCE_NOTICE = 'The hotel did not accept this message.';
const SHORTEST_TEXT = 11;
const HINT_MILLISECONDS = 1000;

interface WritingOptions {
  readonly forums: Forums;
  readonly thread: () => ForumThread | undefined;
  readonly text: () => string;
  readonly onSend: (title: string) => void;
  readonly onSent: () => void;
}

export const createWriting = (options: WritingOptions) => {
  const readText = useWindowTexts();
  const { notice, send, settle, stage } = createConfirmation(SILENCE_NOTICE);
  const [title, setTitle] = createSignal('');
  const nextPostAt = followSource(options.forums, (forums) => forums.nextPostAt);
  const pause = createCountdown(() => nextPostAt() - Date.now() + performance.now());
  const hintEndsAt = performance.now() + HINT_MILLISECONDS;
  const hintSeconds = createCountdown(() => hintEndsAt);
  const isSending = () => stage() === 'waiting';
  const findProblem = (): string => {
    if (!options.thread() && title().trim().length < SHORTEST_TEXT) {
      return readText('groupforum.compose.subject_too_short');
    }
    if (options.text().trim().length < SHORTEST_TEXT) return readText('groupforum.compose.message_too_short');
    if (pause() === 0) return '';
    const time = readText('friendlytime.seconds', { amount: pause() });
    return readText('groupforum.compose.post_cooldown', { time_remaining: time });
  };

  createEffect(nextPostAt, () => {
    if (!isSending()) return;
    settle('');
    options.onSent();
  });
  return {
    title,
    setTitle,
    isSending,
    canSend: () => !isSending() && findProblem() === '',
    status: () => {
      if (isSending()) return readText('groupforum.compose.posting');
      return findProblem() || notice() || (hintSeconds() > 0 ? readText('groupforum.compose.reply_hint') : '');
    },
    send: () => send(() => options.onSend(title().trim())),
  };
};
