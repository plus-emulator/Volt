import { BADGE_RARITIES } from '@volt/world';
import { SearchRow } from '../search-row/search-row.tsx';
import { SelectField, type SelectOption } from '../select-field/select-field.tsx';
import type { BadgeQuery } from './find-badges.ts';

interface BadgeSearchProps {
  readonly query: BadgeQuery;
  readonly onChange: (query: BadgeQuery) => void;
}

const KIND_OPTIONS: readonly SelectOption<BadgeQuery['kind']>[] = [
  { value: 'all', title: 'All' },
  { value: 'normal', title: 'Normal badges' },
  { value: 'achievement', title: 'Achievements' },
];

const RARITY_OPTIONS: readonly SelectOption<BadgeQuery['rarity']>[] = [
  { value: 'all', title: 'All rarities' },
  ...BADGE_RARITIES.map((rarity) => ({
    value: rarity,
    title: `${rarity.charAt(0).toUpperCase()}${rarity.slice(1)}`,
  })),
];

export const BadgeSearch = (props: BadgeSearchProps) => (
  <SearchRow label="Search badges" onSearch={(text) => props.onChange({ ...props.query, text })}>
    <SelectField
      title="Category"
      isTitleHidden
      options={KIND_OPTIONS}
      value={props.query.kind}
      onChange={(kind) => props.onChange({ ...props.query, kind })}
    />
    <SelectField
      title="Rarity"
      isTitleHidden
      options={RARITY_OPTIONS}
      value={props.query.rarity}
      onChange={(rarity) => props.onChange({ ...props.query, rarity })}
    />
  </SearchRow>
);
