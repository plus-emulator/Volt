import { For, Show, untrack } from 'solid-js';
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
  readonly touchHint?: string;
}

const WALKING: Lesson = {
  artName: 'walking',
  textKey: 'snowwar.instructions.1',
  frameCount: 4,
  width: 106,
  height: 115,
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
    touchHint: 'On a touch screen, choose Throw first.',
  },
  {
    artName: 'lobbing',
    textKey: 'snowwar.instructions.4',
    frameCount: 5,
    width: 200,
    height: 166,
    touchHint: 'On a touch screen, choose a lob first.',
  },
  {
    artName: 'making',
    textKey: 'snowwar.instructions.5',
    frameCount: 5,
    width: 142,
    height: 165,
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
      onClick={() => props.onTurn((props.lessonNumber + LESSONS.length - 1) % LESSONS.length)}
    >
      <ArtIcon name="snowstorm-previous" title="‹" />
    </button>
    <button
      class={styles['next']}
      type="button"
      aria-label="Next lesson"
      onClick={() => props.onTurn((props.lessonNumber + 1) % LESSONS.length)}
    >
      <ArtIcon name="snowstorm-next" title="›" />
    </button>
    <nav class={styles['dots']} aria-label="Lessons">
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
    </nav>
  </>
);

interface LessonPageProps extends LessonTurnerProps {
  readonly onReturn: () => void;
}

export const LessonPage = (props: LessonPageProps) => {
  const readText = useWindowTexts();
  const lesson = () => LESSONS[props.lessonNumber] ?? WALKING;
  return (
    <div class={styles['lessons']}>
      <div class={styles['stage']}>
        <Show when={lesson()} keyed>
          {(shown) => <LessonFilm lesson={shown} />}
        </Show>
      </div>
      <p class={styles['text']}>
        {readText(lesson().textKey)} <span class={styles['touchHint']}>{lesson().touchHint}</span>
      </p>
      <LessonTurner {...props} />
      <div class={styles['back']}>
        <LinkButton onPress={props.onReturn}>{readText('snowwar.instructions.back')}</LinkButton>
      </div>
    </div>
  );
};
