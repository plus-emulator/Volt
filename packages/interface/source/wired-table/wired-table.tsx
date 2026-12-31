import { createMemo, createSignal, onCleanup, Show } from 'solid-js';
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
}

const ROW_HEIGHT = matchMedia('(pointer: coarse)').matches ? 44 : 20;
const SCROLLBAR_WIDTH = 21;

export const WiredTable = <Row extends { readonly id: RowId }>(props: WiredTableProps<Row>) => {
  const text = useWiredTexts();
  const [size, setSize] = createSignal({ width: 0, height: 0 });
  const [ownSelectedId, setOwnSelectedId] = createSignal<RowId>();
  const [edited, setEdited] = createSignal<EditedCell>();
  const selectedId = () => props.selectedId ?? ownSelectedId();
  const isScrolling = () => props.rows.length * ROW_HEIGHT > size().height;
  const rowWidth = () => size().width - (isScrolling() ? SCROLLBAR_WIDTH : 0);
  const columns = createMemo(() => props.columns);
  const observer = new ResizeObserver(([measured]) => {
    if (measured) setSize({ width: measured.contentRect.width, height: measured.contentRect.height });
  });
  onCleanup(() => observer.disconnect());
  const select = (id: RowId): void => {
    setOwnSelectedId(id);
    props.onSelect?.(id);
  };
  return (
    <table
      class={styles['table']}
      aria-label={props.label}
      data-disabled={props.isDisabled ? '' : undefined}
      style={{ '--row-width': `${rowWidth()}px` }}
    >
      <Show when={props.hasTitles !== false}>
        <WiredTableTitles columns={columns()} />
      </Show>
      <tbody ref={(rows) => observer.observe(rows)} class={styles['rows']}>
        <Show
          when={props.rows.length > 0}
          fallback={<p class={styles['emptiness']}>{props.emptyText ?? text('wiredmenu.table.empty')}</p>}
        >
          <VirtualGrid entries={props.rows} cellHeight={ROW_HEIGHT}>
            {(row, position) => (
              <WiredTableRow
                row={row()}
                columns={columns()}
                isStriped={position % 2 === 1}
                isSelected={row().id === selectedId()}
                edited={edited()}
                onSelect={() => select(row().id)}
                onEdit={setEdited}
              />
            )}
          </VirtualGrid>
        </Show>
      </tbody>
    </table>
  );
};
