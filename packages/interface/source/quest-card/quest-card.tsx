import type { Quest } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { LinkControls } from '../link-controls.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import { ProgressBar } from '../progress-bar/progress-bar.tsx';
import type { ProgressControls } from '../progress-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { RewardOffer } from '../reward-offer/reward-offer.tsx';
import { findQuestImagePath } from './find-quest-image-path.ts';
import styles from './quest-card.module.css';

interface QuestCardProps {
  readonly controls: ProgressControls;
  readonly links: LinkControls;
}

const QUESTS_LINK = 'quests';

export const QuestCard = (props: QuestCardProps) => {
  const { commands, loadQuestDescriber, locateImage, progress } = props.controls;
  const active = followSource(progress, ({ activeQuest }) => activeQuest);
  const finished = followSource(progress, ({ finishedQuest }) => finishedQuest);
  const describer = createMemo(() => loadQuestDescriber());
  const nameQuest = ({ category, name }: Quest): string => describer()(`quests.${category}.${name}`).title;
  return (
    <Show
      when={finished()}
      fallback={
        <Show when={active()}>
          {(quest) => (
            <aside class={styles['card']} aria-label="Your quest">
              <img class={styles['image']} src={locateImage(findQuestImagePath(quest()))} alt="" />
              <div class={styles['words']}>
                <strong>{nameQuest(quest())}</strong>
                <ProgressBar label={nameQuest(quest())} progress={quest().progress} goal={quest().goal} />
                <LinkButton onPress={() => props.links.follow(QUESTS_LINK)}>Details</LinkButton>
              </div>
            </aside>
          )}
        </Show>
      }
    >
      {(quest) => (
        <aside class={styles['card']} aria-label="You finished a quest">
          <img class={styles['image']} src={locateImage(findQuestImagePath(quest()))} alt="" />
          <div class={styles['words']}>
            <strong>Well done!</strong>
            <span>You finished “{nameQuest(quest())}”.</span>
            <RewardOffer rewards={[quest().reward]} status="claimed" controls={props.controls} />
            <div class={styles['commands']}>
              <Show when={!active() && quest().finishedCount < quest().questCount}>
                <PushButton isMainAction onPress={commands.startNextQuest}>
                  Next quest
                </PushButton>
              </Show>
              <PushButton onPress={progress.dismissFinishedQuest}>Close</PushButton>
            </div>
          </div>
        </aside>
      )}
    </Show>
  );
};
