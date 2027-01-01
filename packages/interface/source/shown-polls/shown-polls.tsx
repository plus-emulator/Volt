import type { Player } from '@volt/world';
import { Show } from 'solid-js';
import { hideDismissed } from '../dismissals.ts';
import { followSource } from '../follow-source.ts';
import type { PollControls } from '../poll-controls.ts';
import { PollOfferCard } from '../poll-panel/poll-offer-card.tsx';
import { PollPanel } from '../poll-panel/poll-panel.tsx';
import { QuickPollCard } from '../quick-poll-card/quick-poll-card.tsx';
import type { RoomView } from '../room-view.ts';

export interface ShownPollsProps {
  readonly polls: PollControls;
  readonly player: Player;
  readonly view: RoomView;
}

export const ShownPolls = (props: ShownPollsProps) => {
  const { roomPolls } = props.polls;
  const offer = followSource(roomPolls, (source) => source.offer);
  const poll = followSource(roomPolls, (source) => source.poll);
  const quickPoll = followSource(roomPolls, (source) => source.quickPoll);
  return (
    <>
      <Show when={hideDismissed(offer())}>{(shown) => <PollOfferCard offer={shown()} controls={props.polls} />}</Show>
      <Show when={hideDismissed(poll())} keyed>
        {(shown) => <PollPanel poll={shown} controls={props.polls} />}
      </Show>
      <Show when={hideDismissed(quickPoll())}>
        {(shown) => (
          <QuickPollCard quickPoll={shown()} controls={props.polls} player={props.player} view={props.view} />
        )}
      </Show>
    </>
  );
};
