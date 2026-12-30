import type { OwnedCompanion } from '@volt/world';
import { createMemo } from 'solid-js';
import type { CompanionControls } from '../companion-controls.ts';
import { nameOptions } from '../name-options.ts';
import { SearchRow } from '../search-row/search-row.tsx';
import { SelectField } from '../select-field/select-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { type CompanionQuery, EVERY_RARITY, EVERY_TYPE, PLANT_TYPE, readPetType } from './find-companions.ts';

interface CompanionSearchProps {
  readonly owned: readonly OwnedCompanion[];
  readonly query: CompanionQuery;
  readonly loadPetNames: CompanionControls['loadPetNames'];
  readonly onChange: (query: CompanionQuery) => void;
}

const LOCATION_OPTIONS = [
  { value: 'any', title: 'inventory.placement.option.anywhere' },
  { value: 'inventory', title: 'inventory.pets.ininventory' },
  { value: 'room', title: 'inventory.pets.inroom' },
] as const;

export const CompanionSearch = (props: CompanionSearchProps) => {
  const readText = useWindowTexts();
  const petNames = createMemo(() => props.loadPetNames());
  const typeIds = createMemo(() =>
    [...new Set(props.owned.map(({ figure }) => readPetType(figure)))].toSorted((first, second) => first - second),
  );
  const typeOptions = () => [
    { value: EVERY_TYPE, title: readText('inventory.pets.filter.type.all') },
    ...typeIds().map((typeId) => ({ value: typeId, title: petNames().nameType(typeId) })),
  ];
  const rarities = createMemo(() =>
    [
      ...new Set(
        props.owned
          .filter(({ figure, plantRarity }) => readPetType(figure) === PLANT_TYPE && plantRarity >= 0)
          .map(({ plantRarity }) => plantRarity),
      ),
    ].toSorted((first, second) => first - second),
  );
  const rarityOptions = () => [
    { value: EVERY_RARITY, title: readText('inventory.pets.filter.rarity.all') },
    ...rarities().map((rarity) => ({ value: rarity, title: String(rarity) })),
  ];
  return (
    <SearchRow label="Search names" onSearch={(text) => props.onChange({ ...props.query, text })}>
      <SelectField
        title="Type"
        isTitleHidden
        options={typeOptions()}
        value={props.query.typeId}
        onChange={(typeId) => props.onChange({ ...props.query, typeId })}
      />
      <SelectField
        title="Rarity"
        isTitleHidden
        isDisabled={props.query.typeId !== PLANT_TYPE}
        options={rarityOptions()}
        value={props.query.typeId === PLANT_TYPE ? props.query.rarity : EVERY_RARITY}
        onChange={(rarity) => props.onChange({ ...props.query, rarity })}
      />
      <SelectField
        title="Location"
        isTitleHidden
        options={nameOptions(LOCATION_OPTIONS, readText)}
        value={props.query.location}
        onChange={(location) => props.onChange({ ...props.query, location })}
      />
    </SearchRow>
  );
};
