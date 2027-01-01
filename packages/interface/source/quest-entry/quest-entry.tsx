import type { Quest } from '@volt/world';
import { type Element as SolidElement, Show } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { HotelPicture } from '../hotel-picture/hotel-picture.tsx';
import type { ProgressDescriber } from '../progress-controls.ts';
import { findQuestImagePath } from '../quest-card/find-quest-image-path.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { QuestCampaign } from './quest-campaign.tsx';
import { QuestCommands } from './quest-commands.tsx';
import styles from './quest-entry.module.css';
import { QuestTime } from './quest-time.tsx';

interface QuestEntryProps {
  readonly categoryName: string;
  readonly quest: Quest | undefined;
  readonly describe: ProgressDescriber;
  readonly controls: Pick<HotelControls, 'locateImage' | 'progress'>;
  readonly details?: SolidElement;
}

export const QuestEntry = (props: QuestEntryProps) => {
  const text = useWindowTexts();
  const describeQuest = (quest: Quest) => props.describe(`quests.${quest.category}.${quest.name}`);
  return (
    <article class={styles['entry']} data-active={props.quest?.isActive ? '' : undefined}>
      <QuestCampaign
        title={props.describe(`quests.${props.categoryName}`).title}
        pictureUrl={props.controls.locateImage(`Quests/${props.categoryName}.png`)}
        quest={props.quest}
      />
      <Show
        when={props.quest}
        fallback={
          <div class={styles['completed']}>
            {text('quests.list.completed')}
            <HotelPicture url={props.controls.locateImage('Quests/category_completed.png')} />
          </div>
        }
      >
        {(quest) => (
          <div class={styles['quest']}>
            <h3 class={styles['header']}>
              <span>{describeQuest(quest()).title}</span>
              <Show when={quest().endsAt}>{(endsAt) => <QuestTime endsAt={endsAt()} />}</Show>
            </h3>
            <HotelPicture class={styles['picture']} url={props.controls.locateImage(findQuestImagePath(quest()))} />
            <div class={styles['words']}>
              <p class={styles['text']}>{describeQuest(quest()).text}</p>
              {props.details}
            </div>
            <QuestCommands quest={quest()} controls={props.controls.progress} />
          </div>
        )}
      </Show>
    </article>
  );
};
