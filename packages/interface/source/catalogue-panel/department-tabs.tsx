import type { CatalogueNode } from '@volt/world';
import { For } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import { type CataloguePath, findFirstPage } from './catalogue-path.ts';
import styles from './department-tabs.module.css';

interface DepartmentTabsProps {
  readonly tabs: readonly CatalogueNode[];
  readonly openTab: CatalogueNode | undefined;
  readonly onOpen: (path: CataloguePath) => void;
}

export const DepartmentTabs = (props: DepartmentTabsProps) => (
  <nav class={styles['tabs']} aria-label="Departments">
    <For each={props.tabs}>
      {(tab) => (
        <PushButton isPressed={props.openTab === tab} onPress={() => props.onOpen(findFirstPage(tab))}>
          {tab.title}
        </PushButton>
      )}
    </For>
  </nav>
);
