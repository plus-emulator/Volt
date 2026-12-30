import type { Quest } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { LinkControls } from '../link-controls.ts';
import type { ProgressControls } from '../progress-controls.ts';
import { findQuestImagePath } from './find-quest-image-path.ts';
import { QuestTracker } from './quest-tracker.tsx';

interface QuestCardProps {
  readonly controls: ProgressControls;
  readonly links: LinkControls;
}

const QUESTS_LINK = 'quests';

export const QuestCard = (props: QuestCardProps) => {
  const { loadQuestDescriber, locateImage, progress } = props.controls;
  const active = followSource(progress, ({ activeQuest }) => activeQuest);
  const describer = createMemo(() => loadQuestDescriber());
  const describeQuest = ({ category, name }: Quest) => describer()(`quests.${category}.${name}`);
  return (
    <Show when={active()}>
      {(quest) => (
        <QuestTracker
          quest={quest()}
          describe={describeQuest(quest())}
          pictureUrl={locateImage(findQuestImagePath(quest()))}
          onDetails={() => props.links.follow(QUESTS_LINK)}
        />
      )}
    </Show>
  );
};
