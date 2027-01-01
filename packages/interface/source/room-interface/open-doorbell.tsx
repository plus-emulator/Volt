import type { Room } from '@volt/world';
import { lazy } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { followSource } from '../follow-source.ts';
import type { ModerationControls } from '../moderation-controls.ts';

const DoorbellPanel = lazy(() => import('../doorbell-panel/doorbell-panel.tsx'), { export: 'DoorbellPanel' });

interface OpenDoorbellProps {
  readonly room: Room;
  readonly onAnswer: ModerationControls['answerDoorbell'];
}

export const OpenDoorbell = (props: OpenDoorbellProps) => {
  const visitors = followSource(props.room.visitorsAtDoor, ({ names }) => names);
  const refuseAll = (): void => {
    for (const playerName of visitors()) props.onAnswer(playerName, false);
  };
  return (
    <LoadedPanel when={visitors().length > 0}>
      <DoorbellPanel visitors={visitors()} onAnswer={props.onAnswer} onClose={refuseAll} />
    </LoadedPanel>
  );
};
