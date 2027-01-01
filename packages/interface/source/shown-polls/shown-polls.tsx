import { Show } from 'solid-js';
import { hideDismissed } from '../dismissals.ts';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { PollOfferCard } from '../poll-panel/poll-offer-card.tsx';
import { PollPanel } from '../poll-panel/poll-panel.tsx';
import { QuickPollCard } from '../quick-poll-card/quick-poll-card.tsx';

export interface ShownPollsProps {
  readonly controls: Pick<HotelControls, 'player' | 'polls' | 'view'>;
}

export const ShownPolls = (props: ShownPollsProps) => {
  const { roomPolls } = props.controls.polls;
  const offer = followSource(roomPolls, (source) => source.offer);
  const poll = followSource(roomPolls, (source) => source.poll);
  const quickPoll = followSource(roomPolls, (source) => source.quickPoll);
  return (
    <>
      <Show when={hideDismissed(offer())}>
        {(shown) => <PollOfferCard offer={shown()} controls={props.controls.polls} />}
      </Show>
      <Show when={hideDismissed(poll())} keyed>
        {(shown) => <PollPanel poll={shown} controls={props.controls.polls} />}
      </Show>
      <Show when={hideDismissed(quickPoll())}>
        {(shown) => (
          <QuickPollCard
            quickPoll={shown()}
            controls={props.controls.polls}
            player={props.controls.player}
            view={props.controls.view}
          />
        )}
      </Show>
    </>
  );
};
