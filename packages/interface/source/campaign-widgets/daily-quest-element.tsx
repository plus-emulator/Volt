import { Show, untrack } from 'solid-js';
import type { CampaignWidgetProps } from './campaign-widget-props.ts';
import { createDailyQuest } from './create-daily-quest.ts';
import styles from './daily-quest.module.css';
import { LookButton } from '../look-button/look-button.tsx';
import { QuestKinds } from './quest-kinds.tsx';
import { QuestLinks } from './quest-links.tsx';
import { QuestTask } from './quest-task.tsx';

export const DailyQuestElement = (props: CampaignWidgetProps) => {
  const controls = untrack(() => props.controls);
  const daily = createDailyQuest(controls, () => props.texts);
  return (
    <Show when={daily.quest()}>
      {(quest) => (
        <div class={styles['element']}>
          <Show
            when={quest().isActive}
            fallback={
              <LookButton look="thick" onPress={daily.accept}>
                <span class={styles['offer']}>
                  <strong>{daily.name()}</strong>
                  {props.texts.read('landing.view.quest.accept')}
                </span>
              </LookButton>
            }
          >
            <QuestTask daily={daily} texts={props.texts} links={controls.links} />
          </Show>
          <QuestKinds daily={daily} texts={props.texts} />
          <QuestLinks daily={daily} texts={props.texts} />
        </div>
      )}
    </Show>
  );
};
