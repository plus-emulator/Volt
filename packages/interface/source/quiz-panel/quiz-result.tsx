import { Show } from 'solid-js';
import { HotelPicture } from '../hotel-picture/hotel-picture.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { QuizLook } from './quiz-looks.ts';
import styles from './quiz-result.module.css';

interface QuizResultProps {
  readonly look: QuizLook;
  readonly total: number;
  readonly wrongCount: number;
  readonly locateImage: (path: string) => string;
}

export const QuizResult = (props: QuizResultProps) => {
  const readText = useWindowTexts();
  const hasPassed = () => props.wrongCount === 0;
  return (
    <div class={styles['result']}>
      <h3>
        {hasPassed()
          ? readText(props.look.keys.success, { question_count: props.total })
          : readText(props.look.keys.failure, {
              correct_count: props.total - props.wrongCount,
              total_count: props.total,
            })}
      </h3>
      <Show when={!hasPassed()}>
        <p>{readText(props.look.keys.advice)}</p>
      </Show>
      <div class={styles['picture']}>
        <HotelPicture url={props.locateImage(hasPassed() ? props.look.successPath : props.look.failurePath)} />
      </div>
    </div>
  );
};
