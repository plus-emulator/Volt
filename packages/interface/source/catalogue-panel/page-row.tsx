import type { CatalogueNode } from '@volt/world';
import styles from './page-row.module.css';

interface PageRowProps {
  readonly node: CatalogueNode;
  readonly isOpen: boolean;
  readonly isExpanded: boolean;
  readonly isNested: boolean;
  readonly locateImage: (path: string) => string;
  readonly onPress: () => void;
}

export const PageRow = (props: PageRowProps) => (
  <button
    class={styles['row']}
    data-part="row"
    type="button"
    data-nested={props.isNested ? '' : undefined}
    aria-current={props.isOpen ? 'page' : undefined}
    aria-expanded={props.node.children.length > 0 ? (props.isExpanded ? 'true' : 'false') : undefined}
    onClick={() => props.onPress()}
  >
    <img
      class={styles['icon']}
      src={props.locateImage(`catalogue/icon_${props.node.iconNumber}.png`)}
      alt=""
      loading="lazy"
    />
    <span class={styles['title']} title={props.node.title}>
      {props.node.title}
    </span>
  </button>
);
