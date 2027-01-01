import { Show } from 'solid-js';
import { hideDismissed } from '../dismissals.ts';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { QuestCard } from '../quest-card/quest-card.tsx';
import { QuestCompletedDialog } from './quest-completed-dialog.tsx';

interface QuestPartsProps {
  readonly controls: Pick<HotelControls, 'links' | 'locateImage' | 'progress'>;
}

export const QuestParts = (props: QuestPartsProps) => {
  const finished = followSource(props.controls.progress.progress, ({ finishedQuest }) => finishedQuest);
  return (
    <>
      <QuestCard controls={props.controls} />
      <Show when={hideDismissed(finished())} keyed>
        {(quest) => <QuestCompletedDialog quest={quest} controls={props.controls} />}
      </Show>
    </>
  );
};
