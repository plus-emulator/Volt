import type { GroupOrder } from '@volt/world';
import { Show } from 'solid-js';
import { SearchRow } from '../search-row/search-row.tsx';
import { SelectField } from '../select-field/select-field.tsx';
import { GROUP_ORDER_OPTIONS } from './group-lists.ts';

interface GroupSearchBarProps {
  readonly hasOrder: boolean;
  readonly order: GroupOrder;
  readonly onOrder: (order: GroupOrder) => void;
  readonly onSearch: (query: string) => void;
}

export const GroupSearchBar = (props: GroupSearchBarProps) => (
  <SearchRow label="Search groups" onSearch={props.onSearch}>
    <Show when={props.hasOrder}>
      <SelectField
        title="Sort by"
        isTitleHidden
        options={GROUP_ORDER_OPTIONS}
        value={props.order}
        onChange={props.onOrder}
      />
    </Show>
  </SearchRow>
);
