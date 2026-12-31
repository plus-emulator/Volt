import { createSignal } from 'solid-js';
import { TextField } from '../text-field/text-field.tsx';
import { useWiredTexts } from '../wired-texts.tsx';
import type { RoomLogSearch } from '../wired-menu-controls.ts';
import styles from '../wired-list/wired-list.module.css';
import { WiredSelect } from '../wired-select/wired-select.tsx';

interface RoomLogFiltersProps {
  readonly search: RoomLogSearch;
  readonly onChange: (change: Partial<RoomLogSearch>) => void;
}

export const ANY_KIND = -1;

const LONGEST_QUERY = 400;
export const LEVELS = [0, 1, 2, 3] as const;
export const ORIGINS = [0, 1] as const;

export const RoomLogFilters = (props: RoomLogFiltersProps) => {
  const text = useWiredTexts();
  const [query, setQuery] = createSignal('');
  const origins = [
    { value: ANY_KIND, title: text('wiredmenu.logs_overview.log_source.all') },
    ...ORIGINS.map((value) => ({ value, title: text(`wiredmenu.logs_overview.log_source.${value}`) })),
  ];
  const levels = [
    { value: ANY_KIND, title: text('wiredmenu.logs_overview.log_level.all') },
    ...LEVELS.map((value) => ({ value, title: text(`wiredmenu.logs_overview.log_level.${value}`) })),
  ];
  return (
    <div class={styles['filters']}>
      <span class={styles['filter']} style={{ '--label-width': '2.8125rem' }}>
        <b>{text('wiredmenu.logs_overview.filter')}</b>
        <TextField
          type="text"
          label=""
          longestText={LONGEST_QUERY}
          text={query()}
          onInput={setQuery}
          onEnter={() => props.onChange({ query: query() })}
        />
      </span>
      <span class={styles['filter']} style={{ '--label-width': '4.625rem' }}>
        <b>{text('wiredmenu.logs_overview.log_source')}</b>
        <WiredSelect
          title={text('wiredmenu.logs_overview.log_source')}
          options={origins}
          value={props.search.origin}
          onChange={(origin) => props.onChange({ origin, query: query() })}
        />
      </span>
      <span class={styles['filter']} style={{ '--label-width': '3.875rem' }}>
        <b>{text('wiredmenu.logs_overview.log_level')}</b>
        <WiredSelect
          title={text('wiredmenu.logs_overview.log_level')}
          options={levels}
          value={props.search.level}
          onChange={(level) => props.onChange({ level, query: query() })}
        />
      </span>
    </div>
  );
};
