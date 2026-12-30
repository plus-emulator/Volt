import type { CatalogueNode, CataloguePage } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import type { LinkControls } from '../link-controls.ts';
import { LinkedText } from '../linked-text/linked-text.tsx';
import { findHeaderText } from './page-content.tsx';
import styles from './page-header.module.css';

interface PageHeaderProps {
  readonly page: CataloguePage;
  readonly node: CatalogueNode | undefined;
  readonly links: LinkControls;
  readonly locateImage: (path: string) => string;
}

const FIRST_HEADER_IMAGE = 'catalog_header_roombuilder';

export const PageHeader = (props: PageHeaderProps) => {
  const image = createMemo<string>((shownImage) => props.page.images[0] || shownImage || FIRST_HEADER_IMAGE);
  return (
    <header class={styles['header']}>
      <img class={styles['backdrop']} src={props.locateImage(`catalogue/${image()}.gif`)} alt="" />
      <Show when={props.node}>
        {(node) => (
          <>
            <img class={styles['icon']} src={props.locateImage(`catalogue/icon_${node().iconNumber}.png`)} alt="" />
            <h3 class={styles['title']}>{node().title}</h3>
          </>
        )}
      </Show>
      <p class={styles['text']}>
        <LinkedText markup={findHeaderText(props.page)} links={props.links} />
      </p>
    </header>
  );
};
