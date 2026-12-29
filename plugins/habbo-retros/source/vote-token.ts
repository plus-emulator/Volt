import { isOneOf, isRecordOf, isText } from '@volt/plugin-api';

type TokenTaker = (token: string) => boolean;

const ATTEMPT_KEY = 'habboretros.attempt';
const RECEIVED = { type: 'habboretros.received' };
const isVoteMessage = isRecordOf<{ readonly type: string; readonly token: string }>({
  type: isOneOf('habboretros.vote'),
  token: isText,
});

export const TEST_ATTEMPT = 'test';

export const startAttempt = (): string => {
  const attempt = crypto.getRandomValues(new Uint32Array(4)).join('-');
  sessionStorage.setItem(ATTEMPT_KEY, attempt);
  return attempt;
};

export const listenToTab = (attempt: string, hasTaken: TokenTaker): (() => void) => {
  const channel = new BroadcastChannel(`habboretros.vote.${attempt}`);
  channel.addEventListener('message', (event: MessageEvent<unknown>) => {
    if (isVoteMessage(event.data) && hasTaken(event.data.token)) channel.postMessage(RECEIVED);
  });
  return () => channel.close();
};

export const listenToFrame = (frame: HTMLIFrameElement, hasTaken: TokenTaker): (() => void) => {
  const readMessage = (event: MessageEvent<unknown>): void => {
    if (event.origin !== location.origin || event.source !== frame.contentWindow) return;
    if (isVoteMessage(event.data) && hasTaken(event.data.token)) event.source?.postMessage(RECEIVED);
  };
  window.addEventListener('message', readMessage);
  return () => window.removeEventListener('message', readMessage);
};
