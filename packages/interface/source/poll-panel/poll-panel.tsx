import { countQuestions, findNextQuestion, type Poll, type PollAnswers } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { ConfirmationCard } from '../confirmation-card/confirmation-card.tsx';
import { LinkButton } from '../link-button/link-button.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { PollControls } from '../poll-controls.ts';
import { FarewellCard } from './farewell-card.tsx';
import { PollHeader } from './poll-header.tsx';
import styles from './poll-panel.module.css';
import { PollQuestionForm } from './poll-question-form.tsx';

interface PollPanelProps {
  readonly poll: Poll;
  readonly controls: PollControls;
}

export const PollPanel = (props: PollPanelProps) => {
  loadPanelArt('polls');
  const { closePoll } = props.controls.roomPolls;
  const [answers, setAnswers] = createSignal<PollAnswers>(new Map());
  const [isStopping, setIsStopping] = createSignal(false);
  const question = () => findNextQuestion(props.poll, answers());
  const answer = (questionId: number, chosen: readonly string[]): void => {
    props.controls.commands.answer(props.poll.id, questionId, chosen);
    setAnswers((known) => new Map(known).set(questionId, chosen));
  };
  return (
    <Show
      when={question() !== undefined}
      fallback={<FarewellCard farewell={props.poll.farewell} onClose={closePoll} />}
    >
      <Panel title="Question" onClose={() => setIsStopping(true)}>
        <div class={styles['poll']}>
          <PollHeader icon="poll-question" headline={props.poll.title} />
          <div class={styles['question']}>
            <Show when={question()} keyed>
              {(asked) => (
                <PollQuestionForm question={asked} answerTitle="OK" onAnswer={(chosen) => answer(asked.id, chosen)}>
                  <span class={styles['number']}>
                    Question {answers().size + 1}/{countQuestions(props.poll)}
                  </span>
                  <LinkButton onPress={() => setIsStopping(true)}>Cancel</LinkButton>
                </PollQuestionForm>
              )}
            </Show>
          </div>
        </div>
      </Panel>
      <Show when={isStopping()}>
        <ConfirmationCard
          question="Cancel poll"
          consequence={"Stop answering?\nAre you sure you want to stop answering the poll? You can't continue later."}
          confirmTitle="OK"
          onConfirm={closePoll}
          onClose={() => setIsStopping(false)}
        />
      </Show>
    </Show>
  );
};
