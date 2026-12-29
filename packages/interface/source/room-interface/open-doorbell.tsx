import type { Room } from '@volt/world';
import { lazy } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';

const WaitingVisitors = lazy(() => import('../doorbell-panel/waiting-visitors.tsx'), { export: 'WaitingVisitors' });

interface OpenDoorbellProps {
  readonly room: Room;
  readonly onAnswer: NavigatorControls['answerDoorbell'];
}

export const OpenDoorbell = (props: OpenDoorbellProps) => {
  const visitors = followSource(props.room, (room) => room.visitorsAtDoor);
  return (
    <LoadedPanel when={visitors().length > 0}>
      <WaitingVisitors room={props.room} visitors={visitors()} onAnswer={props.onAnswer} />
    </LoadedPanel>
  );
};
