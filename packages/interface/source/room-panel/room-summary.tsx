import { isRoomOwner } from '@volt/world';
import { Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { GroupLink } from '../group-link/group-link.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { RoomPicture } from '../room-picture/room-picture.tsx';
import { ArtButton } from '../art-button/art-button.tsx';
import { RoomSummaryCommands } from './room-summary-commands.tsx';
import { RoomSummaryFacts } from './room-summary-facts.tsx';
import { RoomSummaryMarks } from './room-summary-marks.tsx';
import styles from './room-summary.module.css';
import type { RoomPage, RoomPanelProps } from './room-panel.tsx';
import { RunningEvent } from './running-event.tsx';
import { useWindowTexts } from '../window-texts.tsx';

export interface RoomSummaryProps extends RoomPanelProps {
  readonly rightsLevel: number;
  readonly onChoosePage: (page: RoomPage) => void;
}

export const RoomSummary = (props: RoomSummaryProps) => {
  const text = useWindowTexts();
  loadPanelArt('room-summary');
  const { groups, locatePicture, navigator } = props.navigation;
  const roomId = () => props.room.visit.roomId;
  const described = followSource(navigator, ({ describedRoom }) =>
    describedRoom?.id === roomId() ? describedRoom : undefined,
  );
  return (
    <Show when={described()} fallback={<p class={styles['waiting']}>Loading…</p>}>
      {(listing) => (
        <div class={styles['summary']}>
          <RoomSummaryMarks {...props} listing={listing()} />
          <RoomSummaryFacts {...props} listing={listing()} />
          <div class={styles['picture']}>
            <RoomPicture roomId={roomId()} url={listing().picturePath && locatePicture(listing().picturePath ?? '')} />
            <Show when={isRoomOwner(props)}>
              <span class={styles['camera']}>
                <ArtButton
                  icon="room-camera"
                  title="◉"
                  label={text('tooltip.navigator.room.info.add.thumbnail')}
                  onPress={props.onOpenCamera}
                />
              </span>
            </Show>
          </div>
          <Show when={listing().group}>
            {(group) => <GroupLink group={group()} note="This room is the homeroom of this group" controls={groups} />}
          </Show>
          <RunningEvent controls={props.events} room={props.room} />
          <RoomSummaryCommands {...props} />
        </div>
      )}
    </Show>
  );
};
