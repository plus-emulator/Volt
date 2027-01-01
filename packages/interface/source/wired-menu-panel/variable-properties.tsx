import type { WiredVariable } from '@volt/world';
import { createMemo } from 'solid-js';
import { useWiredTexts } from '../wired-texts.tsx';
import type { WiredColumn } from '../wired-table/wired-table-row.tsx';
import { WiredTable } from '../wired-table/wired-table.tsx';
import {
  listProperties,
  listValueNames,
  NAME_FACT,
  type ValueName,
  type VariableProperty,
} from './list-variable-facts.ts';
import styles from './variables-page.module.css';
import parts from './wired-parts.module.css';

interface ShownVariable {
  readonly variable: WiredVariable | undefined;
}

const PropertyTable = (props: ShownVariable) => {
  const text = useWiredTexts();
  const properties = createMemo(() => (props.variable ? listProperties(props.variable, text) : []));
  const columns = (): readonly WiredColumn<VariableProperty>[] => [
    {
      title: text('wiredmenu.variable_overview.properties.column.property'),
      share: 0.52,
      alignment: 'start',
      read: ({ id }) => ({ text: text(`wiredmenu.variable_overview.properties.${id}`) }),
    },
    {
      title: text('wiredmenu.variable_overview.properties.column.value'),
      share: 0.48,
      alignment: 'start',
      read: ({ id, value }) => ({ text: value, ...(id === NAME_FACT && { copiedText: value }) }),
    },
  ];
  return (
    <section class={styles['properties']}>
      <h4 class={parts['heading']}>{text('wiredmenu.variable_overview.properties')}</h4>
      <WiredTable label={text('wiredmenu.variable_overview.properties')} columns={columns()} rows={properties()} />
    </section>
  );
};

const ValueNameTable = (props: ShownVariable) => {
  const text = useWiredTexts();
  const valueNames = createMemo(() => (props.variable ? listValueNames(props.variable) : []));
  const columns = (): readonly WiredColumn<ValueName>[] => [
    {
      title: text('wiredmenu.variable_overview.text.column.value'),
      share: 0.2,
      alignment: 'start',
      read: ({ id }) => ({ text: id, copiedText: id }),
    },
    {
      title: text('wiredmenu.variable_overview.text.column.text'),
      share: 0.8,
      read: ({ value }) => ({ text: value, copiedText: value }),
    },
  ];
  return (
    <section class={styles['values']}>
      <h4 class={parts['heading']}>{text('wiredmenu.variable_overview.text_values')}</h4>
      <WiredTable
        label={text('wiredmenu.variable_overview.text_values')}
        columns={columns()}
        rows={valueNames()}
        isDisabled={valueNames().length === 0}
      />
    </section>
  );
};

export const VariableProperties = (props: ShownVariable) => (
  <div class={styles['facts']}>
    <PropertyTable variable={props.variable} />
    <ValueNameTable variable={props.variable} />
  </div>
);
