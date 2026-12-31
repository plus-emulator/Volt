import type { Quest } from '@volt/world';
import { type Element as SolidElement, Show } from 'solid-js';
import { HotelPicture } from '../hotel-picture/hotel-picture.tsx';
import { ProgressBar } from '../progress-bar/progress-bar.tsx';
import type { ProgressText } from '../progress-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './quest-tracker.module.css';

interface QuestTrackerProps {
  readonly quest: Quest;
  readonly describe: ProgressText;
  readonly pictureUrl: string;
  readonly mark?: SolidElement;
  readonly onDetails?: () => void;
}

const countPercent = ({ progress, goal }: Quest): number => Math.ceil((100 * progress) / Math.max(1, goal));

export const QuestTracker = (props: QuestTrackerProps) => {
  const text = useWindowTexts();
  return (
    <aside class={styles['tracker']} aria-label="Your quest">
      <strong class={styles['name']}>{props.describe.title}</strong>
      <span class={styles['picture']}>
        <HotelPicture url={props.pictureUrl} />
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
