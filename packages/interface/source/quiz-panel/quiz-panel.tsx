import type { Quiz } from '@volt/world';
import { createMemo, Match, Show, Switch } from 'solid-js';
import { dismiss } from '../dismissals.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { createQuizAttempt } from './create-quiz-attempt.ts';
import { QuizButtons } from './quiz-buttons.tsx';
import { findQuizLook } from './quiz-looks.ts';
import styles from './quiz-panel.module.css';
import { QuizQuestionForm } from './quiz-question-form.tsx';
import { QuizResult } from './quiz-result.tsx';
import { QuizReview } from './quiz-review.tsx';
import { QuizRule } from './quiz-rule.tsx';

interface QuizPanelProps {
  readonly quiz: Quiz;
  readonly controls: Pick<HotelControls, 'locateImage' | 'safety'>;
}

const QUIZ_RULES: WindowRules = { size: [499, 470], place: 'center', margins: [70, 1, 1] };

export const QuizPanel = (props: QuizPanelProps) => {
  const readText = useWindowTexts();
  const attempt = createQuizAttempt(() => props.quiz, props.controls.safety);
  const look = createMemo(() => findQuizLook(props.quiz.code));
  const markUrl = () => look().markPath && props.controls.locateImage(look().markPath ?? '');
  const close = (): void => dismiss(props.quiz);
  const ruleText = () => {
    if (attempt.stage() === 'review') return readText(look().keys.wrongAnswers);
    if (attempt.stage() !== 'question') return undefined;
    return readText(look().keys.page, {
      current_page: attempt.position() + 1,
      page_count: attempt.questions().length,
    });
  };
  loadPanelArt('help');
  return (
    <Panel title={readText(look().titles[attempt.stage()])} frame="modal" rules={QUIZ_RULES} onClose={close}>
      <div class={styles['quiz']}>
        <QuizRule text={ruleText()} markUrl={markUrl()} />
        <Switch fallback={<p class={styles['wait']}>{readText(look().keys.wait)}</p>}>
          <Match when={attempt.stage() === 'review'}>
            <QuizReview questions={attempt.wrongQuestions()} answers={attempt.answers()} markUrl={markUrl()} />
          </Match>
          <Match when={attempt.stage() === 'passed' || attempt.stage() === 'failed'}>
            <QuizResult
              look={look()}
              total={attempt.questions().length}
              wrongCount={attempt.wrongQuestions().length}
              locateImage={props.controls.locateImage}
            />
          </Match>
          <Match when={attempt.stage() === 'question'}>
            <Show when={attempt.question()}>
              {(question) => (
                <QuizQuestionForm
                  question={question()}
                  answer={attempt.answers().get(question().id)}
                  pictureUrl={props.controls.locateImage(look().picturePath)}
                  onAnswer={(answer) => attempt.answer(question().id, answer)}
                />
              )}
            </Show>
          </Match>
        </Switch>
        <QuizButtons attempt={attempt} look={look()} onExit={close} />
      </div>
    </Panel>
  );
};
