import { Show, untrack } from 'solid-js';
import { LookButton } from '../look-button/look-button.tsx';
import { WidgetHeading } from '../widget-heading/widget-heading.tsx';
import type { CampaignWidgetProps } from './campaign-widget-props.ts';
import { createDailyQuest } from './create-daily-quest.ts';
import styles from './daily-quest.module.css';
import { QuestKinds } from './quest-kinds.tsx';
import { QuestLinks } from './quest-links.tsx';
import { QuestTask } from './quest-task.tsx';
import { WidgetWords } from './widget-words.tsx';

export const DailyQuestWidget = (props: CampaignWidgetProps) => {
  const controls = untrack(() => props.controls);
  const daily = createDailyQuest(controls, () => props.texts);
  const isAccepted = (): boolean => daily.quest()?.isActive ?? false;
  return (
    <Show when={daily.isLoaded()}>
      <section class={styles['widget']}>
        <div class={styles['header']}>
          <WidgetHeading
            title={props.texts.read(`landing.view.quest.title.${isAccepted() ? 'accepted' : 'notaccepted'}`)}
          />
          <QuestKinds daily={daily} texts={props.texts} />
        </div>
        <div class={styles['story']}>
          <WidgetWords look="caption" words={daily.caption()} links={controls.links} />
          <WidgetWords look="text" words={daily.details()} links={controls.links} />
          <Show when={daily.quest()}>
            <Show
              when={isAccepted()}
              fallback={
                <span class={styles['accept']}>
                  <LookButton look="thick" onPress={daily.accept}>
                    {props.texts.read('landing.view.quest.accept')}
                  </LookButton>
                </span>
              }
            >
              <QuestTask daily={daily} texts={props.texts} links={controls.links} />
            </Show>
            <QuestLinks daily={daily} texts={props.texts} />
          </Show>
        </div>
      </section>
    </Show>
  );
};
