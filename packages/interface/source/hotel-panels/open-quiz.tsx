import { lazy } from 'solid-js';
import { hideDismissed } from '../dismissals.ts';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';

const QuizPanel = lazy(() => import('../quiz-panel/quiz-panel.tsx'), { export: 'QuizPanel' });

export const OpenQuiz = (props: { readonly controls: Pick<HotelControls, 'locateImage' | 'safety'> }) => {
  const quiz = followSource(props.controls.safety.quizzes, ({ started }) => started);
  return (
    <LoadedPanel when={hideDismissed(quiz())} isKeyed>
      {(started) => <QuizPanel quiz={started()} controls={props.controls} />}
    </LoadedPanel>
  );
};
