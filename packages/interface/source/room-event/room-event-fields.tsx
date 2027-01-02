import type { PromotableRoom, RoomCategory } from '@volt/world';
import { createMemo } from 'solid-js';
import { useEtchedField } from '../etched-field/use-etched-field.ts';
import { nameSection } from '../name-section.ts';
import { SelectField } from '../select-field/select-field.tsx';
import { type TextReader, useWindowTexts } from '../window-texts.tsx';
import { NOTHING_CHOSEN, type RoomEventForm } from './create-room-event.ts';
import { EventTextFields } from './event-text-fields.tsx';
import styles from './room-event-page.module.css';

interface RoomEventFieldsProps {
  readonly form: RoomEventForm;
}

const LONGEST_ROOM_NAME = 25;

const listCategories = (categories: readonly RoomCategory[], readText: TextReader) =>
  categories.map(({ id, name }) => {
    const code = `eventcategory__${id}`;
    const title = nameSection(readText, code);
    return { value: id, title: title === code ? name : title };
  });

const shorten = (name: string): string =>
  name.length > LONGEST_ROOM_NAME ? `${name.slice(0, LONGEST_ROOM_NAME)}...` : name;

const listRooms = (rooms: readonly PromotableRoom[], readText: TextReader) =>
  rooms.length === 0
    ? [{ value: NOTHING_CHOSEN, title: readText('roomad.no.available.room') }]
    : rooms.map(({ id, name }) => ({ value: id, title: shorten(name) }));

export const RoomEventFields = (props: RoomEventFieldsProps) => {
  const readText = useWindowTexts();
  const etchedField = useEtchedField();
  const categories = createMemo(() => listCategories(props.form.categories(), readText));
  const rooms = createMemo(() => listRooms(props.form.rooms(), readText));
  return (
    <fieldset class={[styles['fields'], etchedField]} disabled={props.form.confirmation.stage() !== 'choosing'}>
      <SelectField
        look="boxed"
        title={readText('navigator.category')}
        isTitleHidden
        options={categories()}
        value={props.form.draft().categoryId}
        onChange={(categoryId) => props.form.change({ categoryId })}
      />
      <EventTextFields
        nameTitle={readText('roomad.catalog_name')}
        textTitle={readText('roomad.catalog_description')}
        texts={props.form.draft()}
        onChange={props.form.change}
      />
      <SelectField
        look="boxed"
        title={readText('roomad.catalog_roomname')}
        options={rooms()}
        value={props.form.draft().roomId}
        onChange={(roomId) => props.form.change({ roomId })}
      />
    </fieldset>
  );
};
