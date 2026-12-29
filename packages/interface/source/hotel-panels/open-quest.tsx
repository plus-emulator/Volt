import { lazy, Loading, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { LinkControls } from '../link-controls.ts';
import type { ProgressControls } from '../progress-controls.ts';

const QuestCard = lazy(() => import('../quest-card/quest-card.tsx'), { export: 'QuestCard' });

interface OpenQuestProps {
  readonly controls: ProgressControls;
  readonly links: LinkControls;
}

export const OpenQuest = (props: OpenQuestProps) => {
  const hasQuest = followSource(
    props.controls.progress,
    ({ activeQuest, finishedQuest }) => (activeQuest ?? finishedQuest) !== undefined,
  );
  return (
    <Loading>
      <Show when={hasQuest()}>
        <QuestCard controls={props.controls} links={props.links} />
      </Show>
    </Loading>
  );
};
