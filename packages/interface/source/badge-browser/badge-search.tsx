import { BADGE_RARITIES } from '@volt/world';
import { SearchRow } from '../search-row/search-row.tsx';
import { SelectField, type SelectOption } from '../select-field/select-field.tsx';
import type { BadgeFilter, BadgeQuery } from './find-badges.ts';

interface BadgeSearchProps {
  readonly query: BadgeQuery;
  readonly onChange: (query: BadgeQuery) => void;
}

const FILTER_OPTIONS: readonly SelectOption<BadgeFilter>[] = [
  { value: 'everything', title: 'Everything' },
  { value: 'achievements', title: 'Achievements' },
  { value: 'others', title: 'Other badges' },
  ...BADGE_RARITIES.map((rarity) => ({
    value: rarity,
    title: `${rarity.charAt(0).toUpperCase()}${rarity.slice(1)} badges`,
  })),
];

export const BadgeSearch = (props: BadgeSearchProps) => (
  <SearchRow label="Search badges" onSearch={(text) => props.onChange({ ...props.query, text })}>
    <SelectField
      title="Show"
      isTitleHidden
      options={FILTER_OPTIONS}
      value={props.query.filter}
      onChange={(filter) => props.onChange({ ...props.query, filter })}
    />
  </SearchRow>
);
