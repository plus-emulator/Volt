import { followTimeLeft, type PluginApi, PushButton, type RewardDescriber } from '@volt/plugin-api';
import { Show } from 'solid-js';
import type { VerifyAnswer } from '../generated/messages.ts';
import { RewardRow } from '../reward-row/reward-row.tsx';
import styles from './vote-granted.module.css';

interface VoteGrantedProps {
  readonly answer: VerifyAnswer;
  readonly describe: RewardDescriber;
  readonly hotel: PluginApi;
  readonly onClose: () => void;
}

export const VoteGranted = (props: VoteGrantedProps) => {
  const { text } = props.hotel;
  const timeLeft = followTimeLeft(() => props.answer.nextVoteAt);
  return (
    <section class={styles['granted']}>
      <strong class={styles['title']}>{text(props.answer.test ? 'test.title' : 'granted.title')}</strong>
      <RewardRow rewards={props.answer.rewards} describe={props.describe} />
      <Show when={props.answer.bonus.length > 0}>
        <strong>{text('granted.bonus', { day: props.answer.streak })}</strong>
        <RewardRow rewards={props.answer.bonus} describe={props.describe} />
      </Show>
      <Show when={!props.answer.test} fallback={text('test.text')}>
        <span>{text('granted.streak', { day: props.answer.streak })}</span>
        <Show when={timeLeft()}>{(time) => <span>{text('voted.next', { time: time() })}</span>}</Show>
      </Show>
      <PushButton onPress={props.onClose}>{text('granted.done')}</PushButton>
    </section>
  );
};
