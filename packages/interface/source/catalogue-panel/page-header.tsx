import type { CatalogueNode, CataloguePage } from '@volt/world';
import { Show } from 'solid-js';
import styles from './page-header.module.css';
import { readPlainText } from './read-plain-text.ts';

interface PageHeaderProps {
  readonly page: CataloguePage;
  readonly node: CatalogueNode | undefined;
  readonly locateImage: (path: string) => string;
}

export const PageHeader = (props: PageHeaderProps) => (
  <header class={styles['header']}>
    <Show when={props.page.images[0]}>
      {(image) => <img class={styles['backdrop']} src={props.locateImage(`catalogue/${image()}.gif`)} alt="" />}
    </Show>
    <Show when={props.node}>
      {(node) => (
        <>
          <img class={styles['icon']} src={props.locateImage(`catalogue/icon_${node().iconNumber}.png`)} alt="" />
          <h3 class={styles['title']}>{node().title}</h3>
        </>
      )}
    </Show>
    <p class={styles['text']}>{readPlainText(props.page.texts[0])}</p>
  </header>
);
