import type { CatalogueNode } from '@volt/world';
import { useReplacedText } from '../text-replacing.ts';
import { TabBar } from '../tab-bar/tab-bar.tsx';
import { type CataloguePath, findFirstPage } from './catalogue-path.ts';
import styles from './department-tabs.module.css';

interface DepartmentTabsProps {
  readonly tabs: readonly CatalogueNode[];
  readonly openTab: CatalogueNode | undefined;
  readonly onOpen: (path: CataloguePath) => void;
}

export const DepartmentTabs = (props: DepartmentTabsProps) => {
  const showText = useReplacedText();
  const options = () => props.tabs.map((tab) => ({ value: tab, title: showText(tab.title) }));
  return (
    <nav class={styles['departments']} aria-label="Departments">
      <TabBar tabs={options()} chosen={props.openTab} onChoose={(tab) => props.onOpen(findFirstPage(tab))} />
    </nav>
  );
};
