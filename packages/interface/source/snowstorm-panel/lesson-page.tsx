import { createSignal, Show, untrack } from 'solid-js';
import { loadPanelArt } from '../panel-art.ts';
import { PageTurner } from '../page-turner/page-turner.tsx';
import { LinkButton } from '../link-button/link-button.tsx';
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

const LessonFilm = (props: { readonly lesson: Lesson }) => {
  const { artName, frameCount, height, width } = untrack(() => props.lesson);
  loadPanelArt(`snowstorm-${artName}`);
  return (
    <div
      class={styles['film']}
      style={{
        '--film': `var(--icon-lesson-${artName})`,
        '--frame-count': String(frameCount),
        '--film-length': `${frameCount * -height}px`,
        'inline-size': `${width}px`,
        'block-size': `${height}px`,
      }}
    />
  );
};

export const LessonPage = (props: { readonly onReturn: () => void }) => {
  const [lessonNumber, setLessonNumber] = createSignal(0);
  const lesson = () => LESSONS[lessonNumber()] ?? WALKING;
  return (
    <div class={styles['lessons']}>
      <div class={styles['stage']}>
        <Show when={lesson()} keyed>
          {(shown) => <LessonFilm lesson={shown} />}
        </Show>
      </div>
      <p class={styles['text']}>{lesson().text}</p>
      <div class={styles['turner']}>
        <PageTurner pageNumber={lessonNumber()} pageCount={LESSONS.length} onTurn={setLessonNumber} />
      </div>
      <div class={styles['back']}>
        <LinkButton onPress={props.onReturn}>Back</LinkButton>
      </div>
    </div>
  );
};
