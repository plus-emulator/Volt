import { canNameEvent, type EventTexts, isRoomOwner, type Room } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { RoomEventControls } from '../room-event-controls.ts';
import { EventTextFields } from '../room-event/event-text-fields.tsx';
import styles from './room-panel.module.css';

interface RunningEventProps {
  readonly controls: RoomEventControls;
  readonly room: Room;
}

export const RunningEvent = (props: RunningEventProps) => {
  const { commands, roomEvents } = props.controls;
  const running = followSource(roomEvents, (source) => source.running);
  const isOwner = followSource(props.room, isRoomOwner);
  const [draft, setDraft] = createSignal<EventTexts>();
  const save = (texts: EventTexts): void => {
    commands.edit(props.room.visit.roomId, texts);
    setDraft(undefined);
  };
  return (
    <Show when={running()}>
      {(event) => (
        <Show
          when={draft()}
          fallback={
            <div class={styles['buttons']}>
              <span class={styles['question']}>
                <strong>{event().name}</strong>
                <br />
                {event().text}
              </span>
              <Show when={isOwner()}>
                <PushButton onPress={() => setDraft(event())}>Edit event</PushButton>
              </Show>
            </div>
          }
        >
          {(texts) => (
            <>
              <EventTextFields texts={texts()} onChange={(change) => setDraft({ ...texts(), ...change })} />
              <div class={styles['buttons']}>
                <PushButton onPress={() => setDraft(undefined)}>Cancel</PushButton>
                <PushButton isMainAction isDisabled={!canNameEvent(texts().name)} onPress={() => save(texts())}>
                  Save event
                </PushButton>
              </div>
            </>
          )}
        </Show>
      )}
    </Show>
  );
};
