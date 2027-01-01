import { useWiredTexts } from '../wired-texts.tsx';
import type { HoldingsSearch } from '../wired-menu-controls.ts';
import styles from '../wired-list/wired-list.module.css';
import { WiredSelect } from '../wired-select/wired-select.tsx';
import { HOLDER_TYPES } from './holder-types.ts';

interface HoldingsFiltersProps {
  readonly variableName: string;
  readonly search: Pick<HoldingsSearch, 'holderType' | 'order'>;
  readonly onChange: (wanted: Partial<HoldingsSearch>) => void;
}

export const EVERY_TYPE = -1;

const ORDERS = [0, 1, 2, 3, 4, 5] as const;

export const HoldingsFilters = (props: HoldingsFiltersProps) => {
  const text = useWiredTexts();
  const holderTypes = [
    { value: EVERY_TYPE, title: text('wiredmenu.variable_management.usertype.all') },
    ...HOLDER_TYPES.map(({ type }) => ({
      value: type,
      title: text(`wiredmenu.variable_management.usertype.${type}`),
    })),
  ];
  return (
    <div class={styles['filters']} data-kind="holdings">
      <span class={[styles['filter'], styles['name']]}>
        <b>{text('wiredmenu.variable_management.variable_name')}</b>
        {props.variableName}
      </span>
      <span class={styles['filter']} style={{ '--label-width': '4.25rem', '--select-width': '8.1875rem' }}>
        <b>{text('wiredmenu.variable_management.usertype')}</b>
        <WiredSelect
          title={text('wiredmenu.variable_management.usertype')}
          options={holderTypes}
          value={props.search.holderType}
          onChange={(holderType) => props.onChange({ holderType })}
        />
      </span>
      <span class={styles['filter']} style={{ '--label-width': '3.3125rem', '--select-width': '8.4375rem' }}>
        <b>{text('wiredmenu.variable_management.sort_by')}</b>
        <WiredSelect
          title={text('wiredmenu.variable_management.sort_by')}
          options={ORDERS.map((order) => ({
            value: order,
            title: text(`wiredmenu.variable_management.sort_by.${order}`),
          }))}
          value={props.search.order}
          onChange={(order) => props.onChange({ order })}
        />
      </span>
    </div>
  );
};
