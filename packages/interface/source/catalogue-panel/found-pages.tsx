import type { CatalogueNode } from '@volt/world';
import { createMemo } from 'solid-js';
import { IS_TOUCH } from '../is-phone.ts';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { PageRow } from './page-row.tsx';
import { listFoundPages } from './search-catalogue.ts';

const ROW_HEIGHT = IS_TOUCH ? 44 : 21;

interface FoundPagesProps {
  readonly tabs: readonly CatalogueNode[];
  readonly shownNodes: ReadonlySet<CatalogueNode>;
  readonly openNode: CatalogueNode | undefined;
  readonly locateImage: (path: string) => string;
  readonly onOpen: (node: CatalogueNode) => void;
}

export const FoundPages = (props: FoundPagesProps) => {
  const pages = createMemo(() => listFoundPages(props.tabs, props.shownNodes));
  return (
    <VirtualGrid entries={pages()} cellHeight={ROW_HEIGHT}>
      {(page) => (
        <PageRow
          node={page().node}
          isOpen={page().node === props.openNode}
          isExpanded={page().isExpanded}
          isNested={page().isNested}
          locateImage={props.locateImage}
          onPress={() => props.onOpen(page().node)}
        />
      )}
    </VirtualGrid>
  );
};
