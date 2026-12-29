import { For } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import type { SelectOption } from '../select-field/select-field.tsx';
import styles from './tab-bar.module.css';

interface TabBarProps<Tab> {
  readonly tabs: readonly SelectOption<Tab>[];
  readonly chosen: Tab | undefined;
  readonly onChoose: (tab: Tab) => void;
}

export const TabBar = <Tab extends string>(props: TabBarProps<Tab>) => (
  <div class={styles['tabs']}>
    <For each={props.tabs}>
      {({ title, value }) => (
        <PushButton isPressed={props.chosen === value} onPress={() => props.onChoose(value)}>
          {title}
        </PushButton>
      )}
    </For>
  </div>
);
