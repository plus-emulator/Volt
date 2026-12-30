import type { MarketplaceRules, MarketSearch } from '@volt/world';
import { NumberField } from '../number-field/number-field.tsx';
import { SelectField, type SelectOption } from '../select-field/select-field.tsx';
import { TextField } from '../text-field/text-field.tsx';
import styles from './market-filters.module.css';

const LONGEST_QUERY = 56;

const ORDERS: readonly SelectOption<MarketSearch['order']>[] = [
  { value: 'cheapest', title: 'Cheapest' },
  { value: 'dearest', title: 'Dearest' },
];

interface MarketFiltersProps {
  readonly search: MarketSearch;
  readonly rules: MarketplaceRules;
  readonly onChange: (change: Partial<MarketSearch>) => void;
}

export const MarketFilters = (props: MarketFiltersProps) => (
  <div class={styles['filters']}>
    <div class={styles['name']}>
      <TextField
        type="search"
        label="Search the marketplace"
        longestText={LONGEST_QUERY}
        onInput={(query) => props.onChange({ query })}
      />
    </div>
    <NumberField
      title="From"
      value={props.search.lowestPrice ?? props.rules.lowestPrice}
      least={props.rules.lowestPrice}
      most={props.rules.highestPrice}
      onChange={(lowestPrice) => props.onChange({ lowestPrice })}
    />
    <NumberField
      title="To"
      value={props.search.highestPrice ?? props.rules.highestPrice}
      least={props.rules.lowestPrice}
      most={props.rules.highestPrice}
      onChange={(highestPrice) => props.onChange({ highestPrice })}
    />
    <SelectField
      look="boxed"
      title="Order"
      options={ORDERS}
      value={props.search.order}
      onChange={(order) => props.onChange({ order })}
    />
  </div>
);
