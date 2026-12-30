import { SelectField } from '../select-field/select-field.tsx';
import type { FurnitureQuery } from './create-furniture-choice.ts';
import { PLACE_OPTIONS, TYPE_OPTIONS } from './furniture-filters.ts';
import { ORDER_OPTIONS } from './sort-stacks.ts';

interface FurnitureSearchProps {
  readonly query: FurnitureQuery;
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
    <SelectField<FurnitureQuery['type']>
      title="Type"
      isTitleHidden
      options={TYPE_OPTIONS[props.query.place]}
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
