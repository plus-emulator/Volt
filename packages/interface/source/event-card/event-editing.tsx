import { Portal } from '@solidjs/web';
import type { RunningEvent } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import type { RoomEventControls } from '../room-event-controls.ts';
import { EventEditor } from '../room-event/event-editor.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './event-card.module.css';

interface EventEditingProps {
  readonly event: RunningEvent;
  readonly controls: RoomEventControls;
  readonly onPromote: () => void;
}

export const EventEditing = (props: EventEditingProps) => {
  const readText = useWindowTexts();
  const { commands, room, roomEvents } = props.controls;
  const [isEditing, setIsEditing] = createSignal(false);
  const extend = (): void => {
    const { details, roomId } = room.visit;
    roomEvents.extend({ ...props.event, room: { id: roomId, name: details?.name ?? '' } });
    props.onPromote();
  };
  return (
    <>
      <button class={styles['edit']} type="button" onClick={() => setIsEditing((wasEditing) => !wasEditing)}>
        {readText('navigator.roominfo.editevent')}
      </button>
      <button class={[styles['edit'], styles['extend']]} type="button" onClick={extend}>
        {readText('roomad.extend.event')}
      </button>
      <Show when={isEditing()}>
        <Portal>
          <EventEditor
            texts={props.event}
            onSave={(texts) => commands.edit(room.visit.roomId, texts)}
            onClose={() => setIsEditing(false)}
          />
        </Portal>
      </Show>
    </>
  );
};
