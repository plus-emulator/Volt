import { createMemo, createSignal, onCleanup, Show } from 'solid-js';
import { HiddenText } from '../hidden-text/hidden-text.tsx';
import { IS_TOUCH } from '../is-phone.ts';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { useWiredTexts } from '../wired-texts.tsx';
import { type EditedCell, type RowId, type WiredColumn, WiredTableRow } from './wired-table-row.tsx';
import { WiredTableTitles } from './wired-table-titles.tsx';
import styles from './wired-table.module.css';

interface WiredTableProps<Row> {
  readonly label: string;
  readonly columns: readonly WiredColumn<Row>[];
  readonly rows: readonly Row[];
  readonly selectedId?: RowId | undefined;
  readonly hasTitles?: boolean;
  readonly isDisabled?: boolean;
  readonly emptyText?: string;
  readonly onSelect?: (id: RowId) => void;
  readonly onPoint?: (id: RowId) => void;
}

const ROW_HEIGHT = IS_TOUCH ? 44 : 20;
const SCROLLBAR_WIDTH = 21;

const createRowArea = (countRows: () => number) => {
  const [size, setSize] = createSignal({ width: 0, height: 0 });
  const observer = new ResizeObserver(([measured]) => {
    if (measured) setSize({ width: measured.contentRect.width, height: measured.contentRect.height });
  });
  onCleanup(() => observer.disconnect());
  const isScrolling = () => countRows() * ROW_HEIGHT > size().height;
  return {
    follow: (rows: HTMLElement) => observer.observe(rows),
    rowWidth: () => size().width - (isScrolling() ? SCROLLBAR_WIDTH : 0),
  };
};

export const WiredTable = <Row extends { readonly id: RowId }>(props: WiredTableProps<Row>) => {
  const text = useWiredTexts();
  const { follow, rowWidth } = createRowArea(() => props.rows.length);
  const [ownSelectedId, setOwnSelectedId] = createSignal<RowId>();
  const [edited, setEdited] = createSignal<EditedCell>();
  const selectedId = () => props.selectedId ?? ownSelectedId();
  const columns = createMemo(() => props.columns);
  const titleRows = () => (props.hasTitles === false ? 0 : 1);
  const select = (id: RowId): void => {
    setOwnSelectedId(id);
    props.onSelect?.(id);
  };
  return (
    <table
      class={styles['table']}
      aria-rowcount={titleRows() + props.rows.length}
      data-disabled={props.isDisabled ? '' : undefined}
      style={{ '--row-width': `${rowWidth()}px` }}
    >
      <caption>
        <HiddenText>{props.label}</HiddenText>
      </caption>
      <Show when={titleRows() > 0}>
        <WiredTableTitles columns={columns()} />
      </Show>
      <tbody ref={follow} class={styles['rows']}>
        <Show
          when={props.rows.length > 0}
          fallback={<p class={styles['emptiness']}>{props.emptyText ?? text('wiredmenu.table.empty')}</p>}
        >
          <VirtualGrid entries={props.rows} cellHeight={ROW_HEIGHT} hasTableRows>
            {(row, position) => (
              <WiredTableRow
                row={row()}
                place={titleRows() + position + 1}
                columns={columns()}
                isStriped={position % 2 === 1}
                isSelected={row().id === selectedId()}
                edited={edited()}
                onSelect={() => select(row().id)}
                onPoint={() => props.onPoint?.(row().id)}
                onEdit={setEdited}
              />
            )}
          </VirtualGrid>
        </Show>
      </tbody>
    </table>
  );
};
