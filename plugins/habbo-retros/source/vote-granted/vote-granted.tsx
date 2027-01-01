import { LookButton, type PluginApi, type RewardDescriber } from '@volt/plugin-api';
import { Show } from 'solid-js';
import { CommandRow } from '../command-row/command-row.tsx';
import type { VerifyAnswer } from '../generated/messages.ts';
import { RewardRow } from '../reward-row/reward-row.tsx';
import { VoteStage } from '../vote-stage/vote-stage.tsx';
import { VoteBurst } from './vote-burst.tsx';
import styles from './vote-granted.module.css';

interface VoteGrantedProps {
  readonly answer: VerifyAnswer;
  readonly describe: RewardDescriber;
  readonly hotel: PluginApi;
  readonly onClose: () => void;
}

const writeClock = (moment: string): string =>
  new Date(moment).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export const VoteGranted = (props: VoteGrantedProps) => {
  const { locateFile, text } = props.hotel;
  return (
    <>
      <VoteStage>
        <VoteBurst />
        <strong class={styles['title']}>{text(props.answer.test ? 'test.title' : 'granted.title')}</strong>
        <RewardRow rewards={props.answer.rewards} describe={props.describe} look="today" />
        <Show when={!props.answer.test}>
          <strong class={styles['day']}>{text('granted.streak', { day: props.answer.streak })}</strong>
        </Show>
      </VoteStage>
      <Show when={props.answer.bonus.length > 0}>
        <section class={styles['bonus']}>
          <strong class={styles['bonusTitle']}>
            <img class={styles['gift']} src={locateFile('gift.png')} alt="" draggable="false" />
            {text('granted.bonus', { day: props.answer.streak })}
          </strong>
          <RewardRow rewards={props.answer.bonus} describe={props.describe} look="bonus" />
        </section>
      </Show>
      <p class={styles['next']}>
        {props.answer.test ? text('test.text') : text('granted.next', { time: writeClock(props.answer.nextVoteAt) })}
      </p>
      <CommandRow>
        <LookButton look="thick" isMainAction onPress={props.onClose}>
          {text('granted.done')}
        </LookButton>
      </CommandRow>
    </>
  );
};
