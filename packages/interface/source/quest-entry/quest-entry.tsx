import type { Quest } from '@volt/world';
import { Show } from 'solid-js';
import { describeTimeUntil } from '../describe-time.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import type { ProgressControls, ProgressDescriber } from '../progress-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { findQuestImagePath } from '../quest-card/find-quest-image-path.ts';
import { RewardOffer } from '../reward-offer/reward-offer.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './quest-entry.module.css';

interface QuestEntryProps {
  readonly categoryName: string;
  readonly quest: Quest | undefined;
  readonly describe: ProgressDescriber;
  readonly controls: ProgressControls;
  readonly isDetailed?: boolean;
}

const describeCount = (quest: Quest | undefined): string =>
  quest === undefined ? '✓' : `${quest.finishedCount}/${quest.questCount}`;

const findStage = (quest: Quest | undefined): string => {
  if (quest === undefined) return 'finished';
  return quest.isActive ? 'active' : 'waiting';
};

interface QuestFooterProps {
  readonly quest: Quest;
  readonly controls: ProgressControls;
}

const QuestFooter = (props: QuestFooterProps) => {
  const text = useWindowTexts();
  return (
    <>
      <span class={styles['reward']}>
        {text('quests.list.rewardcaption')}
        <RewardOffer rewards={[props.quest.reward]} status="ahead" controls={props.controls} />
      </span>
      <span class={styles['action']}>
        <Show
          when={props.quest.isActive}
          fallback={
            <PushButton onPress={() => props.controls.commands.startQuest(props.quest.id)}>
              {text('quests.list.accept')}
            </PushButton>
          }
        >
          <LinkButton onPress={() => props.controls.commands.cancelQuest(props.quest.id)}>
            {text('quests.list.reject')}
          </LinkButton>
        </Show>
      </span>
    </>
  );
};

export const QuestEntry = (props: QuestEntryProps) => {
  const text = useWindowTexts();
  const describeQuest = (quest: Quest) => props.describe(`quests.${quest.category}.${quest.name}`);
  return (
    <article
      class={styles['entry']}
      data-stage={findStage(props.quest)}
      data-detailed={props.isDetailed ? '' : undefined}
    >
      <div class={styles['campaign']}>
        <strong class={styles['title']}>{props.describe(`quests.${props.categoryName}`).title}</strong>
        <span class={styles['count']}>{describeCount(props.quest)}</span>
      </div>
      <div class={styles['quest']}>
        <Show when={props.quest} fallback={<p class={styles['text']}>{text('quests.list.completed')}</p>}>
          {(quest) => (
            <>
              <h3 class={styles['header']}>
                <span>{describeQuest(quest()).title}</span>
                <Show when={quest().endsAt}>{(endsAt) => <small>{describeTimeUntil(endsAt())}</small>}</Show>
              </h3>
              <img
                class={styles['picture']}
                src={props.controls.locateImage(findQuestImagePath(quest()))}
                alt=""
                loading="lazy"
                decoding="async"
              />
              <p class={styles['text']}>
                {quest().isActive && !props.isDetailed
                  ? describeQuest(quest()).hint || describeQuest(quest()).text
                  : describeQuest(quest()).text}
              </p>
              <Show when={props.isDetailed}>
                <p class={styles['hint']}>{describeQuest(quest()).hint}</p>
              </Show>
              <QuestFooter quest={quest()} controls={props.controls} />
            </>
          )}
        </Show>
      </div>
    </article>
  );
};
