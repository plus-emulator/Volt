import { lazy } from 'solid-js';
import { hideDismissed } from '../dismissals.ts';
import { followSource } from '../follow-source.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { SafetyControls } from '../safety-controls.ts';

const QuizPanel = lazy(() => import('../quiz-panel/quiz-panel.tsx'), { export: 'QuizPanel' });

export const OpenQuiz = (props: { readonly controls: SafetyControls }) => {
  const quiz = followSource(props.controls.quizzes, ({ started }) => started);
  return (
    <LoadedPanel when={hideDismissed(quiz())} isKeyed>
      {(started) => <QuizPanel quiz={started()} controls={props.controls} />}
    </LoadedPanel>
  );
};
