import { Portal } from '@solidjs/web';
import type { EventTexts } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import type { RoomEventControls } from '../room-event-controls.ts';
import { EventEditor } from '../room-event/event-editor.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './event-card.module.css';

interface EventEditingProps {
  readonly texts: EventTexts;
  readonly controls: RoomEventControls;
}

export const EventEditing = (props: EventEditingProps) => {
  const readText = useWindowTexts();
  const { commands, room } = props.controls;
  const [isEditing, setIsEditing] = createSignal(false);
  return (
    <>
      <button class={styles['edit']} type="button" onClick={() => setIsEditing((wasEditing) => !wasEditing)}>
        {readText('navigator.roominfo.editevent')}
      </button>
      <Show when={isEditing()}>
        <Portal>
          <EventEditor
            texts={props.texts}
            onSave={(texts) => commands.edit(room.visit.roomId, texts)}
            onClose={() => setIsEditing(false)}
          />
        </Portal>
      </Show>
    </>
  );
};
