import { createSignal, For, Show, untrack } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './lesson-page.module.css';

interface Lesson {
  readonly artName: string;
  readonly textKey: WindowTextKey;
  readonly frameCount: number;
  readonly width: number;
  readonly height: number;
  readonly hint?: string;
}

const WALKING: Lesson = {
  artName: 'walking',
  textKey: 'snowwar.instructions.1',
  frameCount: 4,
  width: 106,
  height: 115,
  hint: 'Click a ray gun to stand behind it and fire it.',
};
const LESSONS: readonly Lesson[] = [
  WALKING,
  {
    artName: 'throwing',
    textKey: 'snowwar.instructions.2',
    frameCount: 4,
    width: 168,
    height: 73,
  },
  {
    artName: 'aiming',
    textKey: 'snowwar.instructions.3',
    frameCount: 5,
    width: 200,
    height: 130,
    hint: 'On a touch screen, choose Throw first.',
  },
  {
    artName: 'lobbing',
    textKey: 'snowwar.instructions.4',
    frameCount: 5,
    width: 200,
    height: 166,
    hint: 'Add Shift for a shorter lob. On a touch screen, choose a lob first.',
  },
  {
    artName: 'making',
    textKey: 'snowwar.instructions.5',
    frameCount: 5,
    width: 142,
    height: 165,
    hint: 'You can also take them from a pile or a machine.',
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

interface LessonTurnerProps {
  readonly lessonNumber: number;
  readonly onTurn: (lessonNumber: number) => void;
}

const LessonTurner = (props: LessonTurnerProps) => (
  <>
    <button
      class={styles['previous']}
      type="button"
      aria-label="Previous lesson"
      disabled={props.lessonNumber === 0}
      onClick={() => props.onTurn(props.lessonNumber - 1)}
    >
      <ArtIcon name="lesson-previous" title="‹" />
    </button>
    <button
      class={styles['next']}
      type="button"
      aria-label="Next lesson"
      disabled={props.lessonNumber + 1 >= LESSONS.length}
      onClick={() => props.onTurn(props.lessonNumber + 1)}
    >
      <ArtIcon name="lesson-next" title="›" />
    </button>
    <div class={styles['dots']} role="group" aria-label="Lessons">
      <For each={LESSONS}>
        {(_lesson, position) => (
          <button
            class={styles['dot']}
            type="button"
            aria-label={`Lesson ${position() + 1}`}
            aria-current={position() === props.lessonNumber ? 'step' : undefined}
            onClick={() => props.onTurn(position())}
          >
            <ArtIcon name={position() <= props.lessonNumber ? 'lesson-dot-shown' : 'lesson-dot'} title="•" />
          </button>
        )}
      </For>
    </div>
  </>
);

export const LessonPage = (props: { readonly onReturn: () => void }) => {
  const readText = useWindowTexts();
  const [lessonNumber, setLessonNumber] = createSignal(0);
  const lesson = () => LESSONS[lessonNumber()] ?? WALKING;
  return (
    <div class={styles['lessons']}>
      <div class={styles['stage']}>
        <Show when={lesson()} keyed>
          {(shown) => <LessonFilm lesson={shown} />}
        </Show>
      </div>
      <p class={styles['text']}>
        {readText(lesson().textKey)} {lesson().hint}
      </p>
      <LessonTurner lessonNumber={lessonNumber()} onTurn={setLessonNumber} />
      <div class={styles['back']}>
        <LinkButton onPress={props.onReturn}>{readText('snowwar.instructions.back')}</LinkButton>
      </div>
    </div>
  );
};
