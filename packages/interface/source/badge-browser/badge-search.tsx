import { BADGE_RARITIES } from '@volt/world';
import { type KeyedOption, nameOptions } from '../name-options.ts';
import { SearchRow } from '../search-row/search-row.tsx';
import { SelectField } from '../select-field/select-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { BadgeQuery } from './find-badges.ts';

interface BadgeSearchProps {
  readonly query: BadgeQuery;
  readonly onChange: (query: BadgeQuery) => void;
}

const KIND_OPTIONS: readonly KeyedOption<BadgeQuery['kind']>[] = [
  { value: 'all', title: 'inventory.badges.filter.all' },
  { value: 'normal', title: 'inventory.badges.filter.normal_badges' },
  { value: 'achievement', title: 'inventory.badges.filter.achievements' },
];

const RARITY_OPTIONS: readonly KeyedOption<BadgeQuery['rarity']>[] = [
  { value: 'all', title: 'inventory.badges.filter.rarity.all' },
  ...BADGE_RARITIES.map((rarity) => ({ value: rarity, title: `badge.rarity.${rarity}` as const })),
];

export const BadgeSearch = (props: BadgeSearchProps) => {
  const readText = useWindowTexts();
  return (
    <SearchRow label="Search badges" onSearch={(text) => props.onChange({ ...props.query, text })}>
      <SelectField
        title="Category"
        isTitleHidden
        options={nameOptions(KIND_OPTIONS, readText)}
        value={props.query.kind}
        onChange={(kind) => props.onChange({ ...props.query, kind })}
      />
      <SelectField
        title="Rarity"
        isTitleHidden
        options={nameOptions(RARITY_OPTIONS, readText)}
        value={props.query.rarity}
        onChange={(rarity) => props.onChange({ ...props.query, rarity })}
      />
    </SearchRow>
  );
};
