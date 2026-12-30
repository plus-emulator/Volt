import type { OwnedCompanion } from '@volt/world';
import { createMemo } from 'solid-js';
import type { CompanionControls } from '../companion-controls.ts';
import { SearchRow } from '../search-row/search-row.tsx';
import { SelectField } from '../select-field/select-field.tsx';
import { type CompanionQuery, EVERY_TYPE, readPetType } from './find-companions.ts';

interface CompanionSearchProps {
  readonly owned: readonly OwnedCompanion[];
  readonly query: CompanionQuery;
  readonly loadPetNames: CompanionControls['loadPetNames'];
  readonly onChange: (query: CompanionQuery) => void;
}

const RARITY_OPTIONS = [{ value: 'all', title: 'All rarities' }];

export const CompanionSearch = (props: CompanionSearchProps) => {
  const petNames = createMemo(() => props.loadPetNames());
  const typeIds = createMemo(() =>
    [...new Set(props.owned.map(({ figure }) => readPetType(figure)))].toSorted((first, second) => first - second),
  );
  const typeOptions = () => [
    { value: EVERY_TYPE, title: 'All types' },
    ...typeIds().map((typeId) => ({ value: typeId, title: petNames().nameType(typeId) })),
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
        isDisabled
        options={RARITY_OPTIONS}
        value="all"
        onChange={() => undefined}
      />
    </SearchRow>
  );
};
