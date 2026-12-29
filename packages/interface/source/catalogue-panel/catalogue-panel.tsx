import { Loading, Show } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { Panel } from '../panel/panel.tsx';
import styles from './catalogue-panel.module.css';
import { findPath } from './catalogue-path.ts';
import { DepartmentTabs } from './department-tabs.tsx';
import { followCatalogue } from './follow-catalogue.ts';
import { PageBrowser } from './page-browser.tsx';
import { PageContent } from './page-content.tsx';
import { PageHeader } from './page-header.tsx';

interface CataloguePanelProps {
  readonly controls: CatalogueControls;
  readonly onClose: () => void;
}

const ShopNotice = () => <p class={styles['notice']}>Loading…</p>;

export const CataloguePanel = (props: CataloguePanelProps) => {
  const { collapse, follow, open, page, path, tabs } = followCatalogue(props.controls);
  const shownNode = () => findPath(tabs(), ({ pageId }) => pageId === page()?.id)?.at(-1);
  return (
    <Panel title={props.controls.title} onClose={props.onClose}>
      <div class={styles['catalogue']}>
        <DepartmentTabs tabs={tabs()} openTab={path()[0]} onOpen={follow} />
        <Show when={page()} fallback={<ShopNotice />}>
          {(shownPage) => (
            <>
              <PageHeader {...props.controls} page={shownPage()} node={shownNode()} />
              <div class={styles['page']}>
                <PageBrowser
                  tabs={tabs()}
                  path={path()}
                  controls={props.controls}
                  onOpen={(wanted, chosenOfferId) => open((node) => node === wanted, chosenOfferId)}
                  onCollapse={collapse}
                />
                <Loading fallback={<ShopNotice />}>
                  <Show when={shownPage()} keyed>
                    {(openedPage) => (
                      <PageContent
                        page={openedPage}
                        controls={props.controls}
                        onOpenLink={(link) => open((node) => node.link === link)}
                      />
                    )}
                  </Show>
                </Loading>
              </div>
            </>
          )}
        </Show>
      </div>
    </Panel>
  );
};
