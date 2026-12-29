import type { FoundingOptions } from '@volt/world';
import { Show } from 'solid-js';
import { SelectField } from '../select-field/select-field.tsx';
import styles from './founding-panel.module.css';

interface GroupRoomFieldProps {
  readonly rooms: FoundingOptions['rooms'];
  readonly chosenId: number;
  readonly onChoose: (roomId: number) => void;
}

export const GroupRoomField = (props: GroupRoomFieldProps) => {
  const chosenRoom = () => props.rooms.find(({ id }) => id === props.chosenId);
  return (
    <>
      <Show
        when={props.rooms.length > 0}
        fallback={<p class={styles['hint']}>You need a room of your own that has no group yet.</p>}
      >
        <SelectField
          title="Choose a homeroom for Your Group"
          options={props.rooms.map(({ id, name }) => ({ value: id, title: name }))}
          value={props.chosenId}
          onChange={props.onChoose}
        />
        <p class={styles['hint']}>Choose your Group's homeroom carefully: it cannot be changed later.</p>
      </Show>
      <Show when={chosenRoom()?.hasRightsHolders}>
        <p class={styles['hint']}>Players with rights in this room lose them.</p>
      </Show>
    </>
  );
};
