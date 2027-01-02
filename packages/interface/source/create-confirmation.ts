import { type Accessor, createSignal, onCleanup } from 'solid-js';

type ConfirmationStage = 'choosing' | 'confirming' | 'waiting';

export interface Confirmation {
  readonly stage: Accessor<ConfirmationStage>;
  readonly notice: Accessor<string>;
  readonly ask: (refusal?: string) => void;
  readonly cancel: () => void;
  readonly send: (sendCommand: () => void) => void;
  readonly settle: (notice: string) => void;
  readonly keepWaiting: () => void;
}

const ANSWER_TIMEOUT_MILLISECONDS = 10_000;

export const createConfirmation = (silenceNotice: string | (() => string)): Confirmation => {
  const [stage, setStage] = createSignal<ConfirmationStage>('choosing');
  const [notice, setNotice] = createSignal('');
  let answerTimer: ReturnType<typeof setTimeout> | undefined;

  const settle = (message: string): void => {
    if (answerTimer === undefined) return;
    clearTimeout(answerTimer);
    answerTimer = undefined;
    setStage('choosing');
    setNotice(message);
  };
  const giveUp = (): void => settle(typeof silenceNotice === 'string' ? silenceNotice : silenceNotice());
  const ask = (refusal = ''): void => {
    if (answerTimer !== undefined) return;
    setNotice(refusal);
    if (refusal === '') setStage('confirming');
  };
  const send = (sendCommand: () => void): void => {
    if (answerTimer !== undefined) return;
    setStage('waiting');
    answerTimer = setTimeout(giveUp, ANSWER_TIMEOUT_MILLISECONDS);
    sendCommand();
  };
  const cancel = (): void => {
    setNotice('');
    if (answerTimer === undefined) setStage('choosing');
  };

  const keepWaiting = (): void => clearTimeout(answerTimer);

  onCleanup(() => clearTimeout(answerTimer));
  return { stage, notice, ask, cancel, send, settle, keepWaiting };
};
