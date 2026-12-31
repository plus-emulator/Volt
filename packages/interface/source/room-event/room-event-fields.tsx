import type { PromotableRoom, RoomCategory } from '@volt/world';
import { SelectField } from '../select-field/select-field.tsx';
import type { RoomEventForm } from './create-room-event.ts';
import { EventTextFields } from './event-text-fields.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './room-event-page.module.css';

interface RoomEventFieldsProps {
  readonly rooms: readonly PromotableRoom[];
  readonly categories: readonly RoomCategory[];
  readonly draft: ReturnType<RoomEventForm['draft']>;
  readonly isDisabled: boolean;
  readonly onChange: RoomEventForm['change'];
}

const nameOptions = (entries: readonly RoomCategory[]) => entries.map(({ id, name }) => ({ value: id, title: name }));

export const RoomEventFields = (props: RoomEventFieldsProps) => {
  const readText = useWindowTexts();
  return (
    <fieldset class={styles['fields']} disabled={props.isDisabled}>
      <SelectField
        look="boxed"
        title={readText('navigator.category')}
        isTitleHidden
        options={nameOptions(props.categories)}
        value={props.draft.categoryId}
        onChange={(categoryId) => props.onChange({ categoryId })}
      />
      <EventTextFields texts={props.draft} onChange={props.onChange} />
      <SelectField
        look="boxed"
        title={readText('roomad.catalog_roomname')}
        options={
          props.rooms.length > 0
            ? nameOptions(props.rooms)
            : [{ value: 0, title: readText('roomad.no.available.room') }]
        }
        value={props.draft.roomId}
        onChange={(roomId) => props.onChange({ roomId })}
      />
    </fieldset>
  );
};
