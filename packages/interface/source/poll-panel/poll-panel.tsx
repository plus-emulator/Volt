import { countQuestions, findNextQuestion, findQuestionNumber, type Poll, type PollAnswers } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { dismiss } from '../dismissals.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { PollControls } from '../poll-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { FarewellCard } from './farewell-card.tsx';
import { PollHeader } from './poll-header.tsx';
import { POLL_RULES } from './poll-rules.ts';
import styles from './poll-panel.module.css';
import { PollQuestionForm } from './poll-question-form.tsx';
import { StopPollCard } from './stop-poll-card.tsx';

interface PollPanelProps {
  readonly poll: Poll;
  readonly controls: PollControls;
}

export const PollPanel = (props: PollPanelProps) => {
  loadPanelArt('polls');
  const readText = useWindowTexts();
  const close = (): void => dismiss(props.poll);
  const [answers, setAnswers] = createSignal<PollAnswers>(new Map());
  const [isStopping, setIsStopping] = createSignal(false);
  const question = () => findNextQuestion(props.poll, answers());
  const answer = (questionId: number, chosen: readonly string[]): void => {
    props.controls.commands.answer(props.poll.id, questionId, chosen);
    setAnswers((known) => new Map(known).set(questionId, chosen));
  };
  return (
    <Show when={question() !== undefined} fallback={<FarewellCard farewell={props.poll.farewell} onClose={close} />}>
      <Panel title={readText('poll_question_title')} rules={POLL_RULES} onClose={() => setIsStopping(true)}>
        <div class={styles['poll']}>
          <PollHeader icon="poll-question" headline={props.poll.title} />
          <div class={styles['question']}>
            <Show when={question()} keyed>
              {(asked) => (
                <PollQuestionForm
                  question={asked}
                  answerTitle={readText('generic.ok')}
                  onAnswer={(chosen) => answer(asked.id, chosen)}
                >
                  <span class={styles['number']}>
                    {readText('poll_question_number', {
                      number: findQuestionNumber(props.poll, asked.id),
                      count: countQuestions(props.poll),
                    })}
                  </span>
                  <LinkButton onPress={() => setIsStopping(true)}>{readText('cancel')}</LinkButton>
                </PollQuestionForm>
              )}
            </Show>
          </div>
        </div>
      </Panel>
      <Show when={isStopping()}>
        <StopPollCard onStop={close} onClose={() => setIsStopping(false)} />
      </Show>
    </Show>
  );
};
