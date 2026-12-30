import { SelectField, type SelectOption } from '../select-field/select-field.tsx';
import { type TextReader, useWindowTexts } from '../window-texts.tsx';
import { type FurnitureOption, type FurnitureQuery, PLACE_OPTIONS } from './furniture-filters.ts';
import { ORDER_OPTIONS } from './sort-stacks.ts';

interface FurnitureSearchProps {
  readonly query: FurnitureQuery;
  readonly typeOptions: readonly FurnitureOption<string>[];
  readonly onChange: (query: FurnitureQuery) => void;
}

const nameOptions = <Value,>(
  options: readonly FurnitureOption<Value>[],
  readText: TextReader,
): readonly SelectOption<Value>[] =>
  options.map((option) => ('key' in option ? { value: option.value, title: readText(option.key) } : option));

export const FurnitureSearch = (props: FurnitureSearchProps) => {
  const readText = useWindowTexts();
  return (
    <>
      <SelectField
        title="Category"
        isTitleHidden
        options={nameOptions(PLACE_OPTIONS, readText)}
        value={props.query.place}
        onChange={(place) => props.onChange({ ...props.query, place, type: 'any' })}
      />
      <SelectField
        title="Type"
        isTitleHidden
        options={nameOptions(props.typeOptions, readText)}
        value={props.query.type}
        onChange={(type) => props.onChange({ ...props.query, type })}
      />
      <SelectField
        title="Order"
        isTitleHidden
        options={ORDER_OPTIONS}
        value={props.query.order}
        onChange={(order) => props.onChange({ ...props.query, order })}
      />
    </>
  );
};
