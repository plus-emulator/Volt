import type { FoundingOptions } from '@volt/world';
import { useWindowTexts } from '../window-texts.tsx';
import styles from '../group-form/identity-step.module.css';
import { LinkButton } from '../link-button/link-button.tsx';
import { SelectField } from '../select-field/select-field.tsx';

interface GroupRoomFieldProps {
  readonly rooms: FoundingOptions['rooms'];
  readonly chosenId: number;
  readonly onChoose: (roomId: number) => void;
  readonly onCreateRoom: () => void;
}

const NO_ROOM_ID = 0;

export const GroupRoomField = (props: GroupRoomFieldProps) => {
  const readText = useWindowTexts();
  return (
    <>
      <b class={styles['roomLabel']}>{readText('group.edit.base')}</b>
      <div class={styles['room']}>
        <SelectField
          title={readText('group.edit.base')}
          isTitleHidden
          options={[
            { value: NO_ROOM_ID, title: readText('group.edit.base.select.room') },
            ...props.rooms.map(({ id, name }) => ({ value: id, title: name })),
          ]}
          value={props.chosenId}
          onChange={props.onChoose}
        />
      </div>
      <p class={styles['warning']}>{readText('group.edit.base.warning')}</p>
      <span class={styles['newRoom']}>
        <LinkButton onPress={props.onCreateRoom}>{readText('group.createroom')}</LinkButton>
      </span>
    </>
  );
};
