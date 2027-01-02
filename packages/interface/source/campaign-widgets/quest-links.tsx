import { Show } from 'solid-js';
import type { CampaignTexts } from '../campaign-texts.ts';
import type { DailyQuest } from './create-daily-quest.ts';
import styles from './daily-quest.module.css';

interface QuestLinksProps {
  readonly daily: DailyQuest;
  readonly texts: CampaignTexts;
}

export const QuestLinks = (props: QuestLinksProps) => (
  <Show
    when={props.daily.quest()?.isActive}
    fallback={
      <Show when={props.daily.hasNext()}>
        <button class={styles['link']} type="button" onClick={() => props.daily.showNext()}>
          {props.texts.read(`landing.view.quest.nextquest.${props.daily.quest()?.isEasy ? 'easy' : 'hard'}`)}
        </button>
      </Show>
    }
  >
    <button class={styles['link']} type="button" onClick={() => props.daily.leave()}>
      {props.texts.read('landing.view.quest.cancel')}
    </button>
  </Show>
);
