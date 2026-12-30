import { SelectField, type SelectOption } from '../select-field/select-field.tsx';
import { type FurnitureQuery, PLACE_OPTIONS } from './furniture-filters.ts';
import { ORDER_OPTIONS } from './sort-stacks.ts';

interface FurnitureSearchProps {
  readonly query: FurnitureQuery;
  readonly typeOptions: readonly SelectOption<string>[];
  readonly onChange: (query: FurnitureQuery) => void;
}

export const FurnitureSearch = (props: FurnitureSearchProps) => (
  <>
    <SelectField
      title="Category"
      isTitleHidden
      options={PLACE_OPTIONS}
      value={props.query.place}
      onChange={(place) => props.onChange({ ...props.query, place, type: 'any' })}
    />
    <SelectField
      title="Type"
      isTitleHidden
      options={props.typeOptions}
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
