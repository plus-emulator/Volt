import type { Quest } from '@volt/world';
import { type Element as SolidElement, For, Show } from 'solid-js';
import { HotelPicture } from '../hotel-picture/hotel-picture.tsx';
import { ProgressBar } from '../progress-bar/progress-bar.tsx';
import type { ProgressText } from '../progress-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { createQuestPrompt } from './create-quest-prompt.ts';
import styles from './quest-tracker.module.css';

interface QuestTrackerProps {
  readonly quest: Quest;
  readonly describe: ProgressText;
  readonly pictureUrl: string;
  readonly laterPictureUrls?: readonly string[];
  readonly mark?: SolidElement;
  readonly onDetails?: () => void;
}

const countPercent = ({ progress, goal }: Quest): number => Math.ceil((100 * progress) / Math.max(1, goal));

export const QuestTracker = (props: QuestTrackerProps) => {
  const text = useWindowTexts();
  const { prompt, showPrompt } = createQuestPrompt(() => props.quest);
  const hasPrompts = (): boolean => (props.laterPictureUrls?.length ?? 0) > 0;
  return (
    <aside
      class={styles['tracker']}
      aria-label="Your quest"
      data-prompt={hasPrompts() && prompt() !== 'nudge' ? prompt() : undefined}
      data-is-nudging={hasPrompts() && prompt() === 'nudge' ? '' : undefined}
      onAnimationEnd={({ currentTarget, target }) => {
        if (target === currentTarget && prompt() === 'nudge') showPrompt('pictures');
      }}
    >
      <strong class={styles['name']}>{props.describe.title}</strong>
      <span
        class={styles['picture']}
        onAnimationEnd={({ currentTarget, target }) => {
          if (target === currentTarget) showPrompt('nudge');
        }}
      >
        <HotelPicture url={props.pictureUrl} />
        <For each={props.laterPictureUrls}>{(url) => <HotelPicture class={styles['later']} url={url} />}</For>
        {props.mark}
      </span>
      <p class={styles['words']}>{props.describe.text}</p>
      <span class={styles['bar']}>
        <ProgressBar
          label={text('quests.tracker.progress', { progress: countPercent(props.quest) })}
          progress={props.quest.progress}
          goal={props.quest.goal}
          isLabelShown
        />
      </span>
      <Show when={props.onDetails}>
        {(openDetails) => (
          <button class={styles['details']} type="button" onClick={() => openDetails()()}>
            {text('quests.tracker.moreinfo')}
          </button>
        )}
      </Show>
    </aside>
  );
};
