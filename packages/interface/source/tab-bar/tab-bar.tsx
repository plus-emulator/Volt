import { type Element as SolidElement, For } from 'solid-js';
import { ScrollRow } from '../scroll-row/scroll-row.tsx';
import type { SelectOption } from '../select-field/select-field.tsx';
import styles from './tab-bar.module.css';

interface TabBarProps<Tab> {
  readonly tabs: readonly SelectOption<Tab>[];
  readonly chosen: Tab | undefined;
  readonly children?: (tab: Tab) => SolidElement;
  readonly onChoose: (tab: Tab) => void;
}

export const TabBar = <Tab,>(props: TabBarProps<Tab>) => (
  <div class={styles['tabs']} data-tabs>
    <ScrollRow>
      <For each={props.tabs}>
        {({ title, value }) => (
          <button
            class={styles['tab']}
            type="button"
            aria-pressed={props.chosen === value ? 'true' : undefined}
            onClick={({ currentTarget }) => {
              currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' });
              props.onChoose(value);
            }}
          >
            {title}
            {props.children?.(value)}
          </button>
        )}
      </For>
    </ScrollRow>
  </div>
);
