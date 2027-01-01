import { createMemo, For } from 'solid-js';
import { type WiredCell, WiredTableCell } from './wired-table-cell.tsx';
import styles from './wired-table.module.css';

export type RowId = string | number;

export interface WiredColumn<Row> {
  readonly title: string;
  readonly share: number;
  readonly alignment?: 'start';
  readonly read: (row: Row) => WiredCell;
}

export interface EditedCell {
  readonly rowId: RowId;
  readonly column: number;
}

interface WiredTableRowProps<Row> {
  readonly row: Row;
  readonly place: number;
  readonly columns: readonly WiredColumn<Row>[];
  readonly isStriped: boolean;
  readonly isSelected: boolean;
  readonly edited: EditedCell | undefined;
  readonly onSelect: () => void;
  readonly onPoint: () => void;
  readonly onEdit: (cell: EditedCell | undefined) => void;
}

export const WiredTableRow = <Row extends { readonly id: RowId }>(props: WiredTableRowProps<Row>) => {
  const editLastCell = (): void => {
    const column = props.columns.findLastIndex(({ read }) => read(props.row).onChange);
    if (column >= 0) props.onEdit({ rowId: props.row.id, column });
  };
  return (
    <tr
      class={styles['row']}
      tabindex={0}
      aria-rowindex={props.place}
      aria-selected={props.isSelected ? 'true' : 'false'}
      data-striped={props.isStriped ? '' : undefined}
      onFocusIn={() => props.onSelect()}
      onPointerEnter={() => props.onPoint()}
      onKeyDown={(event) => {
        if (event.key === 'Enter' && event.target === event.currentTarget) editLastCell();
      }}
    >
      <For each={props.columns}>
        {(column, position) => {
          const cell = createMemo(() => column.read(props.row));
          return (
            <WiredTableCell
              cell={cell()}
              title={column.title}
              share={column.share}
              alignment={column.alignment}
              isEdited={props.edited?.rowId === props.row.id && props.edited.column === position()}
              onEdit={(isEdited) => props.onEdit(isEdited ? { rowId: props.row.id, column: position() } : undefined)}
            />
          );
        }}
      </For>
    </tr>
  );
};
