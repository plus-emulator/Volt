import type { CampaignTexts } from '../campaign-texts.ts';
import type { LinkControls } from '../link-controls.ts';
import { LinkedText } from '../linked-text/linked-text.tsx';
import { LookButton } from '../look-button/look-button.tsx';
import type { DailyQuest } from './create-daily-quest.ts';
import styles from './daily-quest.module.css';

interface QuestTaskProps {
  readonly daily: DailyQuest;
  readonly texts: CampaignTexts;
  readonly links: LinkControls;
}

export const QuestTask = (props: QuestTaskProps) => (
  <div class={styles['task']}>
    <p class={styles['words']}>
      <LinkedText
        markup={props.texts.read('landing.view.quest.currenttask', { task: props.daily.name() })}
        links={props.links}
        hasStyles
      />
    </p>
    <LookButton look="thick" onPress={() => props.daily.goToRoom()}>
      {props.texts.read('landing.view.quest.go')}
    </LookButton>
  </div>
);
