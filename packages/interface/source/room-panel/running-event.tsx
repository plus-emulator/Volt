import { isRoomOwner, type Room } from '@volt/world';
import { Portal } from '@solidjs/web';
import { createSignal, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { RoomEventControls } from '../room-event-controls.ts';
import { EventEditor } from '../room-event/event-editor.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './room-panel.module.css';

interface RunningEventProps {
  readonly controls: RoomEventControls;
  readonly room: Room;
}

export const RunningEvent = (props: RunningEventProps) => {
  const readText = useWindowTexts();
  const { commands, roomEvents } = props.controls;
  const running = followSource(roomEvents, (source) => source.running);
  const isOwner = followSource(props.room, isRoomOwner);
  const [isEditing, setIsEditing] = createSignal(false);
  return (
    <Show when={running()}>
      {(event) => (
        <>
          <div class={styles['event']}>
            <strong>{event().name}</strong>
            <br />
            {event().text}
          </div>
          <Show when={isOwner()}>
            <PushButton onPress={() => setIsEditing(true)}>{readText('navigator.roominfo.editevent')}</PushButton>
            <Show when={isEditing()}>
              <Portal>
                <EventEditor
                  texts={event()}
                  onSave={(texts) => commands.edit(props.room.visit.roomId, texts)}
                  onClose={() => setIsEditing(false)}
                />
              </Portal>
            </Show>
          </Show>
        </>
      )}
    </Show>
  );
};
