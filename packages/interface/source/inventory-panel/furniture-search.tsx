import { SelectField } from '../select-field/select-field.tsx';
import { PLACE_OPTIONS, type PLACE_FILTERS, TYPE_OPTIONS, type TYPE_FILTERS } from './furniture-filters.ts';

export interface FurnitureQuery {
  readonly place: keyof typeof PLACE_FILTERS;
  readonly type: keyof typeof TYPE_FILTERS;
}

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
      onChange={(place) => props.onChange({ place, type: 'any' })}
    />
    <SelectField<FurnitureQuery['type']>
      title="Type"
      isTitleHidden
      options={TYPE_OPTIONS[props.query.place]}
      value={props.query.type}
      onChange={(type) => props.onChange({ ...props.query, type })}
    />
  </>
);
