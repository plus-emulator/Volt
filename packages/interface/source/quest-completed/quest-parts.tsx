import { Show } from 'solid-js';
import { hideDismissed } from '../dismissals.ts';
import { followSource } from '../follow-source.ts';
import type { LinkControls } from '../link-controls.ts';
import type { ProgressControls } from '../progress-controls.ts';
import { QuestCard } from '../quest-card/quest-card.tsx';
import { QuestCompletedDialog } from './quest-completed-dialog.tsx';

interface QuestPartsProps {
  readonly controls: ProgressControls;
  readonly links: LinkControls;
}

export const QuestParts = (props: QuestPartsProps) => {
  const finished = followSource(props.controls.progress, ({ finishedQuest }) => finishedQuest);
  return (
    <>
      <QuestCard controls={props.controls} links={props.links} />
      <Show when={hideDismissed(finished())} keyed>
        {(quest) => <QuestCompletedDialog quest={quest} controls={props.controls} links={props.links} />}
      </Show>
    </>
  );
};
