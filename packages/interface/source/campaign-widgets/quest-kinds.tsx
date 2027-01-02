import { Show } from 'solid-js';
import type { CampaignTexts } from '../campaign-texts.ts';
import type { DailyQuest } from './create-daily-quest.ts';
import styles from './daily-quest.module.css';

interface QuestPartProps {
  readonly daily: DailyQuest;
  readonly texts: CampaignTexts;
}

export const QuestKinds = (props: QuestPartProps) => (
  <Show when={!props.daily.quest()?.isActive && props.daily.hasBothKinds()}>
    <span class={styles['kinds']}>
      <button
        type="button"
        aria-pressed={props.daily.quest()?.isEasy ? 'true' : 'false'}
        onClick={() => props.daily.chooseEasy()}
      >
        {props.texts.read('landing.view.quest.easy')}
      </button>
      <button
        type="button"
        aria-pressed={props.daily.quest()?.isEasy ? 'false' : 'true'}
        onClick={() => props.daily.chooseHard()}
      >
        {props.texts.read('landing.view.quest.hard')}
      </button>
    </span>
  </Show>
);
