import type { Player, QuickPoll } from '@volt/world';
import { createEffect, createSignal, For, Show } from 'solid-js';
import { dismiss } from '../dismissals.ts';
import { loadPanelArt } from '../panel-art.ts';
import type { PollControls } from '../poll-controls.ts';
import type { RoomView } from '../room-view.ts';
import squeezedStyles from '../squeezed-text/squeezed-text.module.css';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './quick-poll-card.module.css';
import { VoteButton } from './vote-button.tsx';
import { VoteMark } from './vote-mark.tsx';

interface QuickPollCardProps {
  readonly quickPoll: QuickPoll;
  readonly controls: PollControls;
  readonly player: Player;
  readonly view: RoomView;
}

export const QuickPollCard = (props: QuickPollCardProps) => {
  loadPanelArt('polls');
  const { commands } = props.controls;
  const readText = useWindowTexts();
  const [votedQuestionId, setVotedQuestionId] = createSignal<number>();
  const hasVoted = () =>
    votedQuestionId() === props.quickPoll.questionId || props.quickPoll.votes.has(props.player.details?.id ?? 0);
  const vote = (isYes: boolean): void => {
    setVotedQuestionId(props.quickPoll.questionId);
    commands.vote(props.quickPoll.questionId, isYes);
  };
  createEffect(
    () => props.quickPoll.closesAt,
    (closesAt) => {
      const timer = setTimeout(() => dismiss(props.quickPoll), closesAt - performance.now());
      return () => clearTimeout(timer);
    },
  );
  return (
    <>
      <aside class={styles['card']} aria-label="Quick poll">
        <Show
          when={hasVoted() || props.quickPoll.isOver}
          fallback={
            <div class={styles['question']}>
              <strong class={[squeezedStyles['squeezed'], styles['topic']]}>{props.quickPoll.text}</strong>
              <div class={styles['votes']}>
                <VoteButton vote="no" title={readText('generic.no')} onPress={() => vote(false)} />
                <VoteButton vote="yes" title={readText('generic.yes')} onPress={() => vote(true)} />
              </div>
            </div>
          }
        >
          <output class={styles['result']}>
            <strong class={styles['count']} data-vote="no" title={readText('generic.no')}>
              {props.quickPoll.counts.no}
            </strong>
            <span class={[squeezedStyles['squeezed'], styles['asked']]}>{props.quickPoll.text}</span>
            <strong class={styles['count']} data-vote="yes" title={readText('generic.yes')}>
              {props.quickPoll.counts.yes}
            </strong>
          </output>
        </Show>
      </aside>
      <For each={[...props.quickPoll.votes]} keyed={([accountId]) => accountId}>
        {(cast) => <VoteMark accountId={cast()[0]} vote={cast()[1]} followFigure={props.view.followFigure} />}
      </For>
    </>
  );
};
