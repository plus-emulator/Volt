import type { Quest } from '@volt/world';
import { AchievementBar } from '../achievement-bar/achievement-bar.tsx';
import type { ProgressText } from '../progress-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './quest-card.module.css';

interface QuestTrackerProps {
  readonly quest: Quest;
  readonly describe: ProgressText;
  readonly pictureUrl: string;
  readonly onDetails: () => void;
}

const countPercent = ({ progress, goal }: Quest): number => Math.floor((100 * progress) / Math.max(1, goal));

export const QuestTracker = (props: QuestTrackerProps) => {
  const text = useWindowTexts();
  return (
    <aside class={styles['tracker']} aria-label="Your quest">
      <strong class={styles['name']}>{props.describe.title}</strong>
      <img class={styles['picture']} src={props.pictureUrl} alt="" />
      <p class={styles['hint']}>{props.describe.hint || props.describe.text}</p>
      <span class={styles['bar']}>
        <AchievementBar
          text={text('quests.tracker.progress', { progress: countPercent(props.quest) })}
          progress={props.quest.progress}
          goal={props.quest.goal}
        />
      </span>
      <button class={styles['details']} type="button" onClick={() => props.onDetails()}>
        {text('quests.tracker.moreinfo')}
      </button>
    </aside>
  );
};
