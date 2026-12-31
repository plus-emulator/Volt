import type { ScreenChoice } from '@volt/world';
import { createSignal, For, Show } from 'solid-js';
import { countPages } from '../count-pages.ts';
import { loadPanelArt } from '../panel-art.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './choices-screen.module.css';
import { TITLE_KEYS } from './usual-texts.ts';

interface ChoicesScreenProps {
  readonly title: string;
  readonly choices: readonly ScreenChoice[];
  readonly isAboveCameraBar: boolean;
  readonly onAnswer: (input: string) => void;
}

const MOST_ON_ONE_PAGE = 5;
const CHOICES_PER_PAGE = 4;

export const ChoicesScreen = (props: ChoicesScreenProps) => {
  loadPanelArt('wired-screens');
  const readText = useWindowTexts();
  const [page, setPage] = createSignal(0);
  const hasPages = () => props.choices.length > MOST_ON_ONE_PAGE;
  const pageCount = () => countPages({ total: props.choices.length, pageSize: CHOICES_PER_PAGE });
  const firstShown = () => page() * CHOICES_PER_PAGE;
  const shown = () => (hasPages() ? props.choices.slice(firstShown(), firstShown() + CHOICES_PER_PAGE) : props.choices);
  const missingCount = () => (hasPages() ? CHOICES_PER_PAGE - shown().length : 0);
  return (
    <section
      class={styles['choices']}
      aria-label={readText('wired.ui.room_source')}
      data-above-camera-bar={props.isAboveCameraBar ? '' : undefined}
    >
      <span class={styles['source']}>{readText('wired.ui.room_source')}</span>
      <strong class={styles['title']}>{props.title || readText(TITLE_KEYS.choices)}</strong>
      <div class={styles['options']} style={{ '--missing-choices': missingCount() }}>
        <For each={shown()}>
          {({ name, text }, position) => (
            <button
              class={styles['choice']}
              type="button"
              onClick={() => props.onAnswer(name || String(firstShown() + position() + 1))}
            >
              {text}
            </button>
          )}
        </For>
      </div>
      <Show when={hasPages()}>
        <nav class={styles['pages']}>
          <button class={styles['choice']} type="button" disabled={page() === 0} onClick={() => setPage(page() - 1)}>
            {readText('wired.ui.cutscene.previous')}
          </button>
          <span>{`${page() + 1} / ${pageCount()}`}</span>
          <button
            class={styles['choice']}
            type="button"
            disabled={page() + 1 >= pageCount()}
            onClick={() => setPage(page() + 1)}
          >
            {readText('wired.ui.cutscene.next')}
          </button>
        </nav>
      </Show>
    </section>
  );
};
