import type { PluginApi } from '@volt/plugin-api';
import { type Accessor, createSignal } from 'solid-js';
import { type StateMessage, stateMessage } from './generated/messages.ts';

const EXTRA_MILLISECONDS = 1000;

export const followVoteState = (
  { messages, wait }: PluginApi,
  onPopup: (seconds: number) => void,
): Accessor<StateMessage | undefined> => {
  const [state, setState] = createSignal<StateMessage>();
  let stopVoteTimer: (() => void) | undefined;

  messages.listen(stateMessage, (sent) => {
    setState(sent);
    if (sent.popup) onPopup(sent.popupDelaySeconds);
    stopVoteTimer?.();
    if (sent.canVote || !sent.configured) return;
    stopVoteTimer = wait(Date.parse(sent.nextVoteAt) - Date.now() + EXTRA_MILLISECONDS, () =>
      setState({ ...sent, canVote: true, collect: false }),
    );
  });

  return state;
};
