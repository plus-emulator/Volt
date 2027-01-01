import { createMemo, lazy } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { followSource } from '../follow-source.ts';
import type { LinkControls } from '../link-controls.ts';

const QuestParts = lazy(() => import('../quest-completed/quest-parts.tsx'), { export: 'QuestParts' });

interface OpenQuestProps {
  readonly controls: HotelControls;
  readonly links: LinkControls;
}

export const OpenQuest = (props: OpenQuestProps) => {
  const hasQuest = followSource(
    props.controls.progress.progress,
    ({ activeQuest, finishedQuest }) => (activeQuest ?? finishedQuest) !== undefined,
  );
  const hasHadQuest = createMemo<boolean>((hadQuest) => (hadQuest ?? false) || hasQuest());
  return (
    <LoadedPanel when={hasHadQuest()}>
      <QuestParts controls={props.controls} links={props.links} />
    </LoadedPanel>
  );
};
