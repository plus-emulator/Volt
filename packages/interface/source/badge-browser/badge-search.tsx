import type { BadgeRarity } from '@volt/world';
import { type KeyedOption, nameOptions } from '../name-options.ts';
import { SearchRow } from '../search-row/search-row.tsx';
import { SelectField } from '../select-field/select-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { BadgeQuery } from './find-badges.ts';

interface BadgeSearchProps {
  readonly query: BadgeQuery;
  readonly rarities: readonly BadgeRarity[];
  readonly onChange: (query: BadgeQuery) => void;
}

const KIND_OPTIONS: readonly KeyedOption<BadgeQuery['kind']>[] = [
  { value: 'all', title: 'inventory.badges.filter.all' },
  { value: 'normal', title: 'inventory.badges.filter.normal_badges' },
  { value: 'achievement', title: 'inventory.badges.filter.achievements' },
];

const listRarityOptions = (rarities: readonly BadgeRarity[]): readonly KeyedOption<BadgeQuery['rarity']>[] => [
  { value: 'all', title: 'inventory.badges.filter.rarity.all' },
  ...rarities.map((rarity) => ({ value: rarity, title: `badge.rarity.${rarity}` as const })),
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
        options={nameOptions(listRarityOptions(props.rarities), readText)}
        isDisabled={props.rarities.length < 2}
        value={props.query.rarity}
        onChange={(rarity) => props.onChange({ ...props.query, rarity })}
      />
    </SearchRow>
  );
};
