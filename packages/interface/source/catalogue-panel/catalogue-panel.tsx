import type { CatalogueNode } from '@volt/world';
import { Loading, Show } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './catalogue-panel.module.css';
import { type CataloguePath, findPath } from './catalogue-path.ts';
import { ShownContent, ShownHeader } from './catalogue-search.tsx';
import { createCatalogueSearch } from './create-catalogue-search.ts';
import { DepartmentTabs } from './department-tabs.tsx';
import { followCatalogue } from './follow-catalogue.ts';
import { PageBrowser } from './page-browser.tsx';

interface CataloguePanelProps {
  readonly controls: CatalogueControls;
  readonly onClose: () => void;
}

const ShopNotice = () => {
  const readText = useWindowTexts();
  return <p class={styles['notice']}>{readText('generic.loading')}</p>;
};

const CATALOGUE_RULES: WindowRules = {
  size: [570, 635],
  place: [100, 20],
  margins: [33, 0, 3],
  resize: { height: [570] },
  isKeptInside: true,
};

export const CataloguePanel = (props: CataloguePanelProps) => {
  const readText = useWindowTexts();
  const { enter, fold, follow, isFolded, open, page, path, tabs } = followCatalogue(props.controls);
  const search = createCatalogueSearch(props.controls, tabs);
  const shownNode = () => findPath(tabs(), ({ pageId }) => pageId === page()?.id)?.at(-1);
  const openNode = (wanted: CatalogueNode, chosenOfferId?: number): void => {
    search.hide();
    const wantedPath = findPath(tabs(), (node) => node === wanted);
    if (wantedPath) enter(wantedPath, chosenOfferId);
  };
  const openTab = (wanted: CataloguePath): void => {
    search.hide();
    follow(wanted);
  };
  return (
    <Panel title={readText(props.controls.title)} rules={CATALOGUE_RULES} onClose={props.onClose}>
      <div class={styles['catalogue']} data-warehouse={props.controls.warehouse ? '' : undefined}>
        <DepartmentTabs tabs={tabs()} openTab={path()[0]} onOpen={openTab} />
        <Show when={page()} fallback={<ShopNotice />}>
          {(shownPage) => (
            <>
              <ShownHeader search={search} page={shownPage()} node={shownNode()} controls={props.controls} />
              <div class={styles['page']}>
                <PageBrowser
                  tabs={tabs()}
                  path={path()}
                  search={search}
                  controls={props.controls}
                  onOpen={openNode}
                  isFolded={isFolded()}
                  onFold={fold}
                />
                <Loading fallback={<ShopNotice />}>
                  <ShownContent
                    search={search}
                    page={shownPage()}
                    controls={props.controls}
                    onOpenLink={(link) => open((node) => node.link === link)}
                  />
                </Loading>
              </div>
            </>
          )}
        </Show>
      </div>
    </Panel>
  );
};
