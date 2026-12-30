import { lazy } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { followSource } from '../follow-source.ts';
import type { LinkControls } from '../link-controls.ts';
import type { ProgressControls } from '../progress-controls.ts';

const QuestParts = lazy(() => import('../quest-completed/quest-parts.tsx'), { export: 'QuestParts' });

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
    <LoadedPanel when={hasQuest()}>
      <QuestParts controls={props.controls} links={props.links} />
    </LoadedPanel>
  );
};
