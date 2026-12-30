import type { FoundingOptions } from '@volt/world';
import type { GroupWord } from '../group-words/group-words.ts';
import styles from '../group-form/identity-step.module.css';
import { SelectField } from '../select-field/select-field.tsx';

interface GroupRoomFieldProps {
  readonly rooms: FoundingOptions['rooms'];
  readonly chosenId: number;
  readonly word: GroupWord;
  readonly onChoose: (roomId: number) => void;
}

const NO_ROOM_ID = 0;

export const GroupRoomField = (props: GroupRoomFieldProps) => (
  <>
    <b class={styles['roomLabel']}>{props.word('group.edit.base', 'Choose a homeroom for Your Group')}</b>
    <div class={styles['room']}>
      <SelectField
        title={props.word('group.edit.base', 'Choose a homeroom for Your Group')}
        isTitleHidden
        options={[
          { value: NO_ROOM_ID, title: props.word('group.edit.base.select.room', 'Select Group homeroom') },
          ...props.rooms.map(({ id, name }) => ({ value: id, title: name })),
        ]}
        value={props.chosenId}
        onChange={props.onChoose}
      />
    </div>
    <p class={styles['warning']}>
      {props.word(
        'group.edit.base.warning',
        "Choose your Group's homeroom carefully: the homeroom cannot be changed later.",
      )}
    </p>
  </>
);
