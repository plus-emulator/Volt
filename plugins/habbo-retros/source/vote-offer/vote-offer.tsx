import { followTimeLeft, LookButton, type PluginApi, type RewardDescriber } from '@volt/plugin-api';
import { Match, Show, Switch } from 'solid-js';
import { CommandRow } from '../command-row/command-row.tsx';
import type { StateMessage } from '../generated/messages.ts';
import { StreakTrack } from '../streak-track/streak-track.tsx';
import type { VoteFlow } from '../vote-flow.ts';
import { StageNote } from '../vote-stage/stage-note.tsx';
import { TodaysRewards } from './todays-rewards.tsx';

interface VoteOfferProps {
  readonly state: StateMessage;
  readonly flow: VoteFlow;
  readonly isPreview: boolean;
  readonly describe: RewardDescriber;
  readonly hotel: PluginApi;
  readonly onClose: () => void;
  readonly onSnooze: () => void;
}

export const VoteOffer = (props: VoteOfferProps) => {
  const { locateFile, text } = props.hotel;
  const timeLeft = followTimeLeft(() => props.state.nextVoteAt);
  const canVote = () => props.state.canVote || props.isPreview;
  const canCollect = () => !canVote() && props.state.collect;
  const describeNextVote = () => {
    const time = timeLeft();
    return time === undefined ? '' : text('voted.next', { time });
  };
  const vote = () => void (props.state.openIn === 'Tab' ? props.flow.voteInTab() : props.flow.voteInPanel());

  return (
    <>
      <Switch
        fallback={
          <StageNote pictureUrl={locateFile('voted.png')} title={text('voted.title')} text={describeNextVote()} />
        }
      >
        <Match when={canVote()}>
          <TodaysRewards state={props.state} describe={props.describe} hotel={props.hotel} />
        </Match>
        <Match when={canCollect()}>
          <StageNote pictureUrl={locateFile('gift.png')} title={text('collect.title')} text={text('collect.text')} />
        </Match>
      </Switch>
      <StreakTrack
        state={props.state}
        canVote={canVote() || canCollect()}
        describe={props.describe}
        hotel={props.hotel}
      />
      <CommandRow>
        <Show when={canVote() || canCollect()}>
          <LookButton look="thick" isMainAction onPress={vote}>
            {text(canCollect() ? 'collect.button' : 'offer.vote')}
          </LookButton>
        </Show>
        <LookButton look="plain" onPress={props.onClose}>
          {text(canVote() ? 'offer.later' : 'close')}
        </LookButton>
        <Show when={canVote() || canCollect()}>
          <LookButton look="plain" onPress={props.onSnooze}>
            {text('offer.snooze')}
          </LookButton>
        </Show>
      </CommandRow>
    </>
  );
};
