import { type Element as SolidElement, For, untrack } from 'solid-js';
import { loadPanelArt } from '../panel-art.ts';
import { ScrollRow } from '../scroll-row/scroll-row.tsx';
import type { SelectOption } from '../select-field/select-field.tsx';
import styles from './tab-bar.module.css';

interface TabBarProps<Tab> {
  readonly tabs: readonly SelectOption<Tab>[];
  readonly chosen: Tab | undefined;
  readonly look?: 'low';
  readonly children?: (tab: Tab) => SolidElement;
  readonly onChoose: (tab: Tab) => void;
}

export const TabBar = <Tab,>(props: TabBarProps<Tab>) => {
  if (untrack(() => props.look)) loadPanelArt('low-tabs');
  return (
    <div class={styles['tabs']} data-tabs data-look={props.look}>
      <ScrollRow>
        <For each={props.tabs} keyed={({ value }) => value}>
          {(tab) => (
            <button
              class={styles['tab']}
              data-part="tab"
              type="button"
              aria-pressed={props.chosen === tab().value ? 'true' : undefined}
              onClick={({ currentTarget }) => {
                currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' });
                props.onChoose(tab().value);
              }}
            >
              {tab().title}
              {props.children?.(tab().value)}
            </button>
          )}
        </For>
      </ScrollRow>
    </div>
  );
};
