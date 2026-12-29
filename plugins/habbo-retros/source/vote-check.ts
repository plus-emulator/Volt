import type { PluginApi } from '@volt/plugin-api';
import { tellVerify, type VerifyAnswer, verifiedMessage } from './generated/messages.ts';

export type VoteView =
  | { readonly kind: 'offer' | 'tab' | 'checking' }
  | { readonly kind: 'page'; readonly url: string }
  | { readonly kind: 'granted'; readonly answer: VerifyAnswer }
  | { readonly kind: 'problem'; readonly code: string };

const CHECK_MILLISECONDS = 15_000;

const readAnswer = (answer: VerifyAnswer): VoteView => {
  const { outcome, test } = answer;
  if (outcome === 'Granted') return { kind: 'granted', answer };
  const isForOther = test && (outcome === 'SharedConnection' || outcome === 'SetupNeedsCheck');
  return { kind: 'problem', code: isForOther ? 'wrong_test_player' : outcome };
};

export const createVoteCheck = (
  { messages, sounds, wait }: PluginApi,
  show: (view: VoteView) => void,
): ((token?: string) => void) => {
  let checkedToken = '';
  let stopTimer: (() => void) | undefined;

  messages.listen(verifiedMessage, (answer) => {
    if (answer.token !== checkedToken) return;
    stopTimer?.();
    if (answer.outcome === 'Granted') sounds.play('credits');
    show(readAnswer(answer));
  });

  return (token = checkedToken) => {
    checkedToken = token;
    show({ kind: 'checking' });
    messages.send(tellVerify({ token }));
    stopTimer?.();
    stopTimer = wait(CHECK_MILLISECONDS, () => show({ kind: 'problem', code: 'no_answer' }));
  };
};
