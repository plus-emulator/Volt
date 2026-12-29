import { type PluginApi, PushButton } from '@volt/plugin-api';
import { Show } from 'solid-js';
import { MessageCard } from '../message-card/message-card.tsx';
import type { VoteFlow } from '../vote-flow.ts';

interface VoteProblemProps {
  readonly code: string;
  readonly flow: VoteFlow;
  readonly hotel: PluginApi;
  readonly onClose: () => void;
}

const CHECK_AGAIN_CODES = new Set(['Unreachable', 'RateLimited', 'SlowDown', 'no_answer']);
const VOTE_AGAIN_CODES = new Set(['Expired', 'Invalid', 'link_failed', 'popup_blocked']);

export const VoteProblem = (props: VoteProblemProps) => {
  const { text } = props.hotel;
  const findRetry = () => {
    if (CHECK_AGAIN_CODES.has(props.code)) return props.flow.checkAgain;
    return VOTE_AGAIN_CODES.has(props.code) ? props.flow.goBack : undefined;
  };
  return (
    <MessageCard
      title={text(`problem.${props.code}.title`)}
      text={text(`problem.${props.code}.text`, { id: props.hotel.state.player()?.id ?? '' })}
    >
      <Show when={findRetry() !== undefined}>
        <PushButton onPress={() => findRetry()?.()}>{text('retry')}</PushButton>
      </Show>
      <PushButton onPress={props.onClose}>{text('close')}</PushButton>
    </MessageCard>
  );
};
