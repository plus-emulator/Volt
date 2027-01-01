import { followTimeLeft, type PluginApi, PushButton, type RewardDescriber } from '@volt/plugin-api';
import { Match, Show, Switch } from 'solid-js';
import type { StateMessage } from '../generated/messages.ts';
import { MessageCard } from '../message-card/message-card.tsx';
import { RewardRow } from '../reward-row/reward-row.tsx';
import { StreakTrack } from '../streak-track/streak-track.tsx';
import { listBonus } from '../streak.ts';
import type { VoteFlow } from '../vote-flow.ts';
import styles from './vote-offer.module.css';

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
  const { text } = props.hotel;
  const timeLeft = followTimeLeft(() => props.state.nextVoteAt);
  const canVote = () => props.state.canVote || props.isPreview;
  const canCollect = () => !canVote() && props.state.collect;
  const describeNextVote = () => {
    const time = timeLeft();
    return time === undefined ? '' : text('voted.next', { time });
  };
  const bonus = () => listBonus(props.state, props.state.nextDay);
  const vote = () => void (props.state.openIn === 'Tab' ? props.flow.voteInTab() : props.flow.voteInPanel());

  return (
    <div class={styles['offer']}>
      <Switch fallback={<MessageCard title={text('voted.title')} text={describeNextVote()} />}>
        <Match when={canVote()}>
          <section class={styles['rewards']}>
            <div>
              {text('offer.kicker', { hotel: props.state.hotelName || text('hotel') })}
              <RewardRow rewards={props.state.today} describe={props.describe} />
            </div>
            <Show when={bonus().length > 0}>
              <div class={styles['bonus']}>
                {text('offer.bonus')}
                <RewardRow rewards={bonus()} describe={props.describe} />
              </div>
            </Show>
          </section>
        </Match>
        <Match when={canCollect()}>
          <MessageCard title={text('collect.title')} text={text('collect.text')} />
        </Match>
      </Switch>
      <StreakTrack
        state={props.state}
        canVote={canVote() || canCollect()}
        describe={props.describe}
        hotel={props.hotel}
      />
      <div class={styles['commands']}>
        <Show when={canVote() || canCollect()}>
          <PushButton onPress={vote}>{text(canCollect() ? 'collect.button' : 'offer.vote')}</PushButton>
          <PushButton onPress={props.onSnooze}>{text('offer.snooze')}</PushButton>
        </Show>
        <PushButton onPress={props.onClose}>{text(canVote() ? 'offer.later' : 'close')}</PushButton>
      </div>
    </div>
  );
};
