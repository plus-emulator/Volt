import { QUIZ_CODES, type QuizCode } from '@volt/world';
import { createMemo, For, Loading, Show } from 'solid-js';
import { ButtonRow } from '../button-row/button-row.tsx';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { SafetyControls } from '../safety-controls.ts';
import { OpenQuiz } from './open-quiz.tsx';

interface QuizPageProps {
  readonly controls: SafetyControls;
}

const QUIZ_TITLES: Readonly<Record<QuizCode, string>> = {
  HabboWay1: 'Behaviour quiz',
  SafetyQuiz1: 'Safety quiz',
};

export const QuizPage = (props: QuizPageProps) => {
  const { commands, loadQuizTexts, quizzes } = props.controls;
  const quiz = followSource(quizzes, (source) => source.started);
  const texts = createMemo(loadQuizTexts);
  return (
    <Loading>
      <Show
        when={quiz()}
        keyed
        fallback={
          <>
            <p>Do you know how to treat others and stay safe in the hotel? Answer every question right for a badge.</p>
            <ButtonRow>
              <For each={QUIZ_CODES}>
                {(code) => <PushButton onPress={() => commands.startQuiz(code)}>{QUIZ_TITLES[code]}</PushButton>}
              </For>
            </ButtonRow>
          </>
        }
      >
        {(started) => (
          <>
            <OpenQuiz quiz={started} texts={texts()} controls={props.controls} />
            <ButtonRow>
              <PushButton onPress={() => quizzes.start(undefined)}>Back to the quizzes</PushButton>
            </ButtonRow>
          </>
        )}
      </Show>
    </Loading>
  );
};
