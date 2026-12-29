import {
  LONGEST_EVENT_NAME,
  LONGEST_EVENT_TEXT,
  type PromotableRoom,
  type RoomCategory,
  SHORTEST_EVENT_NAME,
} from '@volt/world';
import { LabelledField } from '../labelled-field/labelled-field.tsx';
import { SelectField } from '../select-field/select-field.tsx';
import { LongTextField } from '../text-field/long-text-field.tsx';
import { TextField } from '../text-field/text-field.tsx';
import type { RoomEventForm } from './create-room-event.ts';
import styles from './room-event-page.module.css';

interface RoomEventFieldsProps {
  readonly rooms: readonly PromotableRoom[];
  readonly categories: readonly RoomCategory[];
  readonly draft: ReturnType<RoomEventForm['draft']>;
  readonly isDisabled: boolean;
  readonly onChange: RoomEventForm['change'];
}

const nameOptions = (entries: readonly RoomCategory[]) => entries.map(({ id, name }) => ({ value: id, title: name }));

export const RoomEventFields = (props: RoomEventFieldsProps) => (
  <fieldset class={styles['fields']} disabled={props.isDisabled}>
    <SelectField
      title="Room"
      options={nameOptions(props.rooms)}
      value={props.draft.roomId}
      onChange={(roomId) => props.onChange({ roomId })}
    />
    <SelectField
      title="Kind of event"
      options={nameOptions(props.categories)}
      value={props.draft.categoryId}
      onChange={(categoryId) => props.onChange({ categoryId })}
    />
    <LabelledField title="Name of the event">
      <TextField
        type="text"
        label={`At least ${SHORTEST_EVENT_NAME} letters`}
        longestText={LONGEST_EVENT_NAME}
        text={props.draft.name}
        onInput={(name) => props.onChange({ name })}
      />
    </LabelledField>
    <LabelledField title="What happens at the event?">
      <LongTextField
        label="What happens at the event?"
        longestText={LONGEST_EVENT_TEXT}
        text={props.draft.text}
        onInput={(text) => props.onChange({ text })}
      />
    </LabelledField>
  </fieldset>
);
