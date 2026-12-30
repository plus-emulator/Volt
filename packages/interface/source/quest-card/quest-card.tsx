import type { Quest } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { LinkControls } from '../link-controls.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import { ProgressBar } from '../progress-bar/progress-bar.tsx';
import type { ProgressControls } from '../progress-controls.ts';
import { findQuestImagePath } from './find-quest-image-path.ts';
import styles from './quest-card.module.css';

interface QuestCardProps {
  readonly controls: ProgressControls;
  readonly links: LinkControls;
}

const QUESTS_LINK = 'quests';

export const QuestCard = (props: QuestCardProps) => {
  const { loadQuestDescriber, locateImage, progress } = props.controls;
  const active = followSource(progress, ({ activeQuest }) => activeQuest);
  const describer = createMemo(() => loadQuestDescriber());
  const nameQuest = ({ category, name }: Quest): string => describer()(`quests.${category}.${name}`).title;
  return (
    <Show when={active()}>
      {(quest) => (
        <aside class={styles['card']} aria-label="Your quest">
          <img class={styles['image']} src={locateImage(findQuestImagePath(quest()))} alt="" />
          <div class={styles['words']}>
            <LinkButton onPress={() => props.links.follow(QUESTS_LINK)}>{nameQuest(quest())}</LinkButton>
            <ProgressBar label={nameQuest(quest())} progress={quest().progress} goal={quest().goal} />
          </div>
        </aside>
      )}
    </Show>
  );
};
