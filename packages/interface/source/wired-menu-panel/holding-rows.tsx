import type { Holding, WiredVariable } from '@volt/world';
import { describeMoment } from '../describe-moment.ts';
import { NotedLine } from '../noted-line/noted-line.tsx';
import { SelectableRow } from '../selectable-row/selectable-row.tsx';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { describeValue } from './describe-value.ts';
import styles from './wired-menu-panel.module.css';

interface HoldingRowsProps {
  readonly variable: WiredVariable;
  readonly holdings: readonly Holding[];
  readonly onOpen: (accountId: number) => void;
}

const ROW_HEIGHT = 44;

export const HoldingRows = (props: HoldingRowsProps) => (
  <VirtualGrid entries={props.holdings} cellHeight={ROW_HEIGHT}>
    {(holding) => (
      <SelectableRow
        label={`Open ${holding().name}`}
        isSelected={false}
        onSelect={() => props.onOpen(holding().accountId)}
      >
        <NotedLine note={`Changed ${describeMoment(holding().changedAt)}`}>
          <span class={styles['holding']}>
            <span>{holding().name}</span>
            <b>{describeValue(props.variable, holding().value)}</b>
          </span>
        </NotedLine>
      </SelectableRow>
    )}
  </VirtualGrid>
);
