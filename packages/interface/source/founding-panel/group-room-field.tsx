import type { FoundingOptions } from '@volt/world';
import type { TextReader } from '../window-texts.tsx';
import styles from '../group-form/identity-step.module.css';
import { SelectField } from '../select-field/select-field.tsx';

interface GroupRoomFieldProps {
  readonly rooms: FoundingOptions['rooms'];
  readonly chosenId: number;
  readonly word: TextReader;
  readonly onChoose: (roomId: number) => void;
}

const NO_ROOM_ID = 0;

export const GroupRoomField = (props: GroupRoomFieldProps) => (
  <>
    <b class={styles['roomLabel']}>{props.word('group.edit.base')}</b>
    <div class={styles['room']}>
      <SelectField
        title={props.word('group.edit.base')}
        isTitleHidden
        options={[
          { value: NO_ROOM_ID, title: props.word('group.edit.base.select.room') },
          ...props.rooms.map(({ id, name }) => ({ value: id, title: name })),
        ]}
        value={props.chosenId}
        onChange={props.onChoose}
      />
    </div>
    <p class={styles['warning']}>{props.word('group.edit.base.warning')}</p>
  </>
);
