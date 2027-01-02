import type { CatalogueNode, CataloguePage } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import type { WarehouseControls } from '../catalogue-controls.ts';
import type { LinkControls } from '../link-controls.ts';
import { PageText } from '../page-text/page-text.tsx';
import { useReplacedText } from '../text-replacing.ts';
import { findHeaderText } from './page-content.tsx';
import { WarehouseStatus } from './warehouse-status.tsx';
import styles from './page-header.module.css';

interface PageHeaderProps {
  readonly page: CataloguePage;
  readonly node: CatalogueNode | undefined;
  readonly links: LinkControls;
  readonly warehouse: WarehouseControls | undefined;
  readonly locateImage: (path: string) => string;
}

const WAREHOUSE_ICON = 193;
const FIRST_HEADER_IMAGE = 'catalog_header_roombuilder';

export const PageHeader = (props: PageHeaderProps) => {
  const showText = useReplacedText();
  const image = createMemo<string>((shownImage) => props.page.images[0] || shownImage || FIRST_HEADER_IMAGE);
  const iconNumber = () => (props.warehouse ? WAREHOUSE_ICON : props.node?.iconNumber);
  return (
    <header class={styles['header']} data-part="page-header">
      <img class={styles['backdrop']} src={props.locateImage(`catalogue/${image()}.gif`)} alt="" />
      <Show when={iconNumber()}>
        {(number) => <img class={styles['icon']} src={props.locateImage(`catalogue/icon_${number()}.png`)} alt="" />}
      </Show>
      <Show
        when={props.warehouse}
        keyed
        fallback={
          <>
            <h3 class={styles['title']}>{showText(props.node?.title ?? '')}</h3>
            <p class={styles['text']}>
              <PageText markup={findHeaderText(props.page)} links={props.links} />
            </p>
          </>
        }
      >
        {(warehouse) => <WarehouseStatus controls={warehouse} />}
      </Show>
    </header>
  );
};
