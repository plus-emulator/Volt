import { findNextQuestion, type Poll, type PollAnswers } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { ButtonRow } from '../button-row/button-row.tsx';
import type { PollControls } from '../poll-controls.ts';
import { PanelBody } from '../panel-body/panel-body.tsx';
import { Panel } from '../panel/panel.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { PollQuestionForm } from './poll-question-form.tsx';

interface PollPanelProps {
  readonly poll: Poll;
  readonly controls: PollControls;
}

export const PollPanel = (props: PollPanelProps) => {
  const [answers, setAnswers] = createSignal<PollAnswers>(new Map());
  const question = () => findNextQuestion(props.poll, answers());
  const answer = (questionId: number, chosen: readonly string[]): void => {
    props.controls.commands.answer(props.poll.id, questionId, chosen);
    setAnswers((known) => new Map(known).set(questionId, chosen));
  };
  const close = (): void => {
    if (question()) props.controls.commands.decline(props.poll.id);
    props.controls.roomPolls.closePoll();
  };
  return (
    <Panel title={props.poll.title} onClose={close}>
      <PanelBody>
        <Show
          when={question()}
          keyed
          fallback={
            <>
              <p>{props.poll.farewell}</p>
              <ButtonRow>
                <PushButton onPress={close}>Close</PushButton>
              </ButtonRow>
            </>
          }
        >
          {(asked) => <PollQuestionForm question={asked} onAnswer={(chosen) => answer(asked.id, chosen)} />}
        </Show>
      </PanelBody>
    </Panel>
  );
};
