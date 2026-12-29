import { createSignal } from 'solid-js';
import { PageTurner } from '../page-turner/page-turner.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './lesson-page.module.css';

interface Lesson {
  readonly artName: string;
  readonly frameCount: number;
  readonly width: number;
  readonly height: number;
  readonly text: string;
}

const WALKING: Lesson = {
  artName: 'walking',
  frameCount: 4,
  width: 106,
  height: 115,
  text: 'Click an empty tile to walk to it. Click a ray gun to stand behind it and fire it.',
};
const LESSONS: readonly Lesson[] = [
  WALKING,
  {
    artName: 'throwing',
    frameCount: 4,
    width: 168,
    height: 73,
    text: 'Click an opponent to throw a snowball at them.',
  },
  {
    artName: 'aiming',
    frameCount: 5,
    width: 200,
    height: 130,
    text: 'Hold Shift and click a tile to throw there. On a touch screen, choose Throw first.',
  },
  {
    artName: 'lobbing',
    frameCount: 5,
    width: 200,
    height: 166,
    text: 'Hold Alt to throw over obstacles, or Alt and Shift for a shorter lob. On a touch screen, choose a lob first.',
  },
  {
    artName: 'making',
    frameCount: 5,
    width: 142,
    height: 165,
    text: 'You carry five snowballs at most. Make more with the green button, or take them from a pile or a machine.',
  },
];

export const LessonPage = (props: { readonly onReturn: () => void }) => {
  const [lessonNumber, setLessonNumber] = createSignal(0);
  const lesson = () => LESSONS[lessonNumber()] ?? WALKING;
  return (
    <>
      <div class={styles['stage']}>
        <div
          class={styles['film']}
          style={{
            '--film': `var(--icon-lesson-${lesson().artName})`,
            '--frame-count': String(lesson().frameCount),
            '--film-length': `${lesson().frameCount * -lesson().height}px`,
            'inline-size': `${lesson().width}px`,
            'block-size': `${lesson().height}px`,
          }}
        />
      </div>
      <p class={styles['text']}>{lesson().text}</p>
      <PageTurner pageNumber={lessonNumber()} pageCount={LESSONS.length} onTurn={setLessonNumber} />
      <PushButton onPress={props.onReturn}>Back</PushButton>
    </>
  );
};
