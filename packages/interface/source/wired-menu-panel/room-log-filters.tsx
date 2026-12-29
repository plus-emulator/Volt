import { PushButton } from '../push-button/push-button.tsx';
import { ROOM_LOG_LEVELS } from '../room-log-levels.ts';
import { SelectField, type SelectOption } from '../select-field/select-field.tsx';
import { TextField } from '../text-field/text-field.tsx';
import type { RoomLogSearch } from '../wired-menu-controls.ts';
import { ANY_KIND } from './room-log-kinds.ts';
import styles from './wired-menu-panel.module.css';

interface RoomLogFiltersProps {
  readonly search: RoomLogSearch;
  readonly onChange: (change: Partial<RoomLogSearch>) => void;
}

const LONGEST_QUERY = 64;

const LEVEL_OPTIONS: readonly SelectOption<number>[] = [
  { value: ANY_KIND, title: 'Every level' },
  ...ROOM_LOG_LEVELS.map((title, value) => ({ value, title })),
];

const ORIGIN_OPTIONS: readonly SelectOption<number>[] = [
  { value: ANY_KIND, title: 'The hotel and boxes' },
  { value: 0, title: 'The hotel' },
  { value: 1, title: 'Boxes' },
];

export const RoomLogFilters = (props: RoomLogFiltersProps) => (
  <div class={styles['filters']}>
    <SelectField
      title="Level"
      isTitleHidden
      options={LEVEL_OPTIONS}
      value={props.search.level}
      onChange={(level) => props.onChange({ level })}
    />
    <SelectField
      title="Written by"
      isTitleHidden
      options={ORIGIN_OPTIONS}
      value={props.search.origin}
      onChange={(origin) => props.onChange({ origin })}
    />
    <TextField
      type="search"
      label="Search the log"
      longestText={LONGEST_QUERY}
      text={props.search.query}
      onInput={(query) => props.onChange({ query })}
    />
    <PushButton onPress={() => props.onChange({})}>Refresh</PushButton>
  </div>
);
