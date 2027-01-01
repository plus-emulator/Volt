import { createEffect } from 'solid-js';
import type { RowId } from '../wired-table/wired-table-row.tsx';

interface RowSelection {
  readonly rows: () => readonly { readonly id: RowId }[];
  readonly selectedId: () => RowId | undefined;
  readonly select: (id: RowId | undefined) => void;
}

const NOWHERE = -1;

export const selectAfterDelete = ({ rows, select, selectedId }: RowSelection) => {
  let deletedPosition = NOWHERE;
  createEffect(
    () => ({ shown: rows(), chosenId: selectedId() }),
    ({ chosenId, shown }) => {
      if (deletedPosition === NOWHERE || shown.some(({ id }) => id === chosenId)) return;
      select(shown[deletedPosition]?.id);
      deletedPosition = NOWHERE;
    },
  );
  return (deletedId: RowId): void => {
    deletedPosition = rows().findIndex(({ id }) => id === deletedId);
  };
};
