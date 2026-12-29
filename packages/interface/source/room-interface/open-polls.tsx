import type { Player } from '@volt/world';
import { lazy, Loading, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { PollControls } from '../poll-controls.ts';
import type { RoomView } from '../room-view.ts';

const PollOfferCard = lazy(() => import('../poll-panel/poll-offer-card.tsx'), { export: 'PollOfferCard' });
const PollPanel = lazy(() => import('../poll-panel/poll-panel.tsx'), { export: 'PollPanel' });
const QuickPollCard = lazy(() => import('../quick-poll-card/quick-poll-card.tsx'), { export: 'QuickPollCard' });

interface OpenPollsProps {
  readonly polls: PollControls;
  readonly player: Player;
  readonly view: RoomView;
}

export const OpenPolls = (props: OpenPollsProps) => {
  const { roomPolls } = props.polls;
  const offer = followSource(roomPolls, (source) => source.offer);
  const poll = followSource(roomPolls, (source) => source.poll);
  const quickPoll = followSource(roomPolls, (source) => source.quickPoll);
  return (
    <Loading>
      <Show when={offer()}>{(shown) => <PollOfferCard offer={shown()} controls={props.polls} />}</Show>
      <Show when={poll()} keyed>
        {(shown) => <PollPanel poll={shown} controls={props.polls} />}
      </Show>
      <Show when={quickPoll()}>
        {(shown) => (
          <QuickPollCard quickPoll={shown()} controls={props.polls} player={props.player} view={props.view} />
        )}
      </Show>
    </Loading>
  );
};
