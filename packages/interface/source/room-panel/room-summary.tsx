import { Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { loadPanelArt } from '../panel-art.ts';
import { HomeGroup } from './home-group.tsx';
import { RoomSummaryCommands } from './room-summary-commands.tsx';
import { RoomSummaryFacts } from './room-summary-facts.tsx';
import { RoomSummaryMarks } from './room-summary-marks.tsx';
import styles from './room-summary.module.css';
import type { RoomPage, RoomPanelProps } from './room-panel.tsx';
import { SummaryPicture } from './summary-picture.tsx';

export interface RoomSummaryProps extends RoomPanelProps {
  readonly rightsLevel: number;
  readonly onChoosePage: (page: RoomPage) => void;
}

export const RoomSummary = (props: RoomSummaryProps) => {
  loadPanelArt('room-summary');
  const { groups } = props.controls;
  const { navigator } = props.controls.navigator;
  const roomId = () => props.controls.room.visit.roomId;
  const described = followSource(navigator, ({ describedRoom }) =>
    describedRoom?.id === roomId() ? describedRoom : undefined,
  );
  return (
    <Show when={described()} fallback={<div class={styles['waiting']} aria-busy="true" />}>
      {(listing) => (
        <div class={styles['summary']}>
          <RoomSummaryMarks controls={props.controls} rightsLevel={props.rightsLevel} listing={listing()} />
          <RoomSummaryFacts controls={props.controls} listing={listing()} />
          <SummaryPicture {...props} listing={listing()} />
          <Show when={listing().group}>
            {(group) => <HomeGroup group={group()} onOpen={() => groups.windows.open(group().id)} />}
          </Show>
          <RoomSummaryCommands {...props} />
        </div>
      )}
    </Show>
  );
};
