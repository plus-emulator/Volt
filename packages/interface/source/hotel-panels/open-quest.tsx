import { lazy } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { followSource } from '../follow-source.ts';
import type { LinkControls } from '../link-controls.ts';
import type { ProgressControls } from '../progress-controls.ts';

const QuestCard = lazy(() => import('../quest-card/quest-card.tsx'), { export: 'QuestCard' });
const QuestCompletedDialog = lazy(() => import('../quest-completed/quest-completed-dialog.tsx'), {
  export: 'QuestCompletedDialog',
});

interface OpenQuestProps {
  readonly controls: ProgressControls;
  readonly links: LinkControls;
}

export const OpenQuest = (props: OpenQuestProps) => {
  const hasActiveQuest = followSource(props.controls.progress, ({ activeQuest }) => activeQuest !== undefined);
  return (
    <LoadedPanel when={hasActiveQuest()}>
      <QuestCard controls={props.controls} links={props.links} />
    </LoadedPanel>
  );
};

export const OpenFinishedQuest = (props: OpenQuestProps) => {
  const finished = followSource(props.controls.progress, ({ finishedQuest }) => finishedQuest);
  return (
    <LoadedPanel when={finished()} isKeyed>
      {(quest) => <QuestCompletedDialog quest={quest()} controls={props.controls} links={props.links} />}
    </LoadedPanel>
  );
};
