import { SelectField } from '../select-field/select-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { type FurnitureQuery, PLACE_OPTIONS } from './furniture-filters.ts';
import { type FurnitureOption, nameFurnitureOptions } from './name-furniture-options.ts';
import { ORDER_OPTIONS } from './sort-stacks.ts';

interface FurnitureSearchProps {
  readonly query: FurnitureQuery;
  readonly typeOptions: readonly FurnitureOption<string>[];
  readonly onChange: (query: FurnitureQuery) => void;
}

export const FurnitureSearch = (props: FurnitureSearchProps) => {
  const readText = useWindowTexts();
  return (
    <>
      <SelectField
        title="Category"
        isTitleHidden
        options={nameFurnitureOptions(PLACE_OPTIONS, readText)}
        value={props.query.place}
        onChange={(place) => props.onChange({ ...props.query, place, type: 'any' })}
      />
      <SelectField
        title="Type"
        isTitleHidden
        options={nameFurnitureOptions(props.typeOptions, readText)}
        value={props.query.type}
        onChange={(type) => props.onChange({ ...props.query, type })}
      />
      <SelectField
        title="Order"
        isTitleHidden
        options={nameFurnitureOptions(ORDER_OPTIONS, readText)}
        value={props.query.order}
        onChange={(order) => props.onChange({ ...props.query, order })}
      />
    </>
  );
};
