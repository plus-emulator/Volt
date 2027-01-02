import { lazy } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';

const RoomQuestions = lazy(() => import('./room-questions.tsx'), { export: 'RoomQuestions' });

export const OpenRoomQuestions = (props: { readonly controls: HotelControls }) => {
  const isBreeding = followSource(props.controls.companions.breeding, ({ content }) =>
    Object.values(content).some(Boolean),
  );
  const hasNoCategory = followSource(
    props.controls.ownership.ownership,
    ({ uncategorizedRoomId }) => uncategorizedRoomId !== undefined,
  );
  return (
    <LoadedPanel when={isBreeding() || hasNoCategory()}>
      <RoomQuestions controls={props.controls} />
    </LoadedPanel>
  );
};
