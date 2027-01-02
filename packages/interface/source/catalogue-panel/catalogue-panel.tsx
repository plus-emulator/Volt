import type { CatalogueNode } from '@volt/world';
import { createMemo, type Element as SolidElement, Loading, Show } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './catalogue-panel.module.css';
import { type CataloguePath, findPath } from './catalogue-path.ts';
import { createCatalogueSearch } from './create-catalogue-search.ts';
import { DepartmentTabs } from './department-tabs.tsx';
import { followCatalogue, type OpenedCatalogue } from './follow-catalogue.ts';
import { PageBrowser } from './page-browser.tsx';
import { SearchOrPageContent, SearchOrPageHeader } from './search-or-page.tsx';

interface CataloguePanelProps extends OpenedCatalogue {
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
const WAREHOUSE_RULES: WindowRules = { ...CATALOGUE_RULES, size: [570, 655], resize: { height: [540] } };

interface CatalogueFrameProps {
  readonly controls: Pick<HotelControls, 'catalogue'>;
  readonly children: SolidElement;
  readonly onClose: () => void;
}

const CatalogueFrame = (props: CatalogueFrameProps) => {
  const readText = useWindowTexts();
  const isWarehouse = () => props.controls.catalogue.warehouse !== undefined;
  return (
    <Panel
      title={readText(props.controls.catalogue.title)}
      frame={isWarehouse() ? 'amber' : undefined}
      rules={isWarehouse() ? WAREHOUSE_RULES : CATALOGUE_RULES}
      onClose={props.onClose}
    >
      <div class={styles['catalogue']} data-warehouse={isWarehouse() ? '' : undefined}>
        {props.children}
      </div>
    </Panel>
  );
};

export const CataloguePanel = (props: CataloguePanelProps) => {
  const { enter, fold, follow, isFolded, open, page, path, tabs } = followCatalogue(props);
  const search = createCatalogueSearch(props.controls.catalogue, tabs);
  const shownNode = createMemo(() => findPath(tabs(), ({ pageId }) => pageId === page()?.id)?.at(-1));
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
    <CatalogueFrame controls={props.controls} onClose={props.onClose}>
      <Show when={!props.controls.catalogue.warehouse}>
        <DepartmentTabs tabs={tabs()} openTab={path()[0]} onOpen={openTab} />
      </Show>
      <Show when={page()} fallback={<ShopNotice />}>
        {(shownPage) => (
          <>
            <SearchOrPageHeader search={search} page={shownPage()} node={shownNode()} controls={props.controls} />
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
                <SearchOrPageContent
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
    </CatalogueFrame>
  );
};
