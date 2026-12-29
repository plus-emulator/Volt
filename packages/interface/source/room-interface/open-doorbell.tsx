import type { Room } from '@volt/world';
import { lazy, Loading, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';

const DoorbellPanel = lazy(() => import('../doorbell-panel/doorbell-panel.tsx'), { export: 'DoorbellPanel' });

interface OpenDoorbellProps {
  readonly room: Room;
  readonly onAnswer: NavigatorControls['answerDoorbell'];
}

export const OpenDoorbell = (props: OpenDoorbellProps) => {
  const visitors = followSource(props.room, (room) => room.visitorsAtDoor);
  return (
    <Loading>
      <Show when={visitors().length > 0}>
        <DoorbellPanel visitors={visitors()} onAnswer={props.onAnswer} />
      </Show>
    </Loading>
  );
};
