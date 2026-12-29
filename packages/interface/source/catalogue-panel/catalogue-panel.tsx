import type { CatalogueNode, CataloguePage } from '@volt/world';
import { For, Loading, Show } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { Panel } from '../panel/panel.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './catalogue-panel.module.css';
import { type CataloguePath, findFirstPage } from './catalogue-path.ts';
import { followCatalogue } from './follow-catalogue.ts';
import { PageBrowser } from './page-browser.tsx';
import { PageContent } from './page-content.tsx';
import { PageHeader } from './page-header.tsx';

interface CataloguePanelProps {
  readonly controls: CatalogueControls;
  readonly onClose: () => void;
}

interface OpenedPageProps {
  readonly page: CataloguePage;
  readonly path: CataloguePath;
  readonly controls: CatalogueControls;
  readonly onOpen: (isWanted: (node: CatalogueNode) => boolean) => void;
  readonly onCollapse: (path: CataloguePath) => void;
}

const ShopNotice = () => <p class={styles['notice']}>Loading…</p>;

const OpenedPage = (props: OpenedPageProps) => {
  const { locateImage } = props.controls;
  const listPages = () => props.path[0]?.children ?? [];
  return (
    <>
      <PageHeader page={props.page} node={props.path.at(-1)} locateImage={locateImage} />
      <div class={styles['page']}>
        <Show when={listPages().length > 0}>
          <PageBrowser
            nodes={listPages()}
            path={props.path}
            locateImage={locateImage}
            onOpen={(wanted) => props.onOpen((node) => node === wanted)}
            onCollapse={props.onCollapse}
          />
        </Show>
        <Loading fallback={<ShopNotice />}>
          <Show when={props.page} keyed>
            {(shownPage) => (
              <PageContent
                page={shownPage}
                controls={props.controls}
                onOpenLink={(link) => props.onOpen((node) => node.link === link)}
              />
            )}
          </Show>
        </Loading>
      </div>
    </>
  );
};

export const CataloguePanel = (props: CataloguePanelProps) => {
  const { collapse, follow, open, page, path, tabs } = followCatalogue(props.controls);
  return (
    <Panel title={props.controls.title} onClose={props.onClose}>
      <div class={styles['catalogue']}>
        <nav class={styles['tabs']} aria-label="Departments">
          <For each={tabs()}>
            {(tab) => (
              <PushButton isPressed={path()[0] === tab} onPress={() => follow(findFirstPage(tab))}>
                {tab.title}
              </PushButton>
            )}
          </For>
        </nav>
        <Show when={page()} fallback={<ShopNotice />}>
          {(shownPage) => (
            <OpenedPage
              page={shownPage()}
              path={path()}
              controls={props.controls}
              onOpen={open}
              onCollapse={collapse}
            />
          )}
        </Show>
      </div>
    </Panel>
  );
};
