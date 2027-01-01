import type { HabbiconGroup } from '../group-habbicons.ts';
import { GroupedRows } from '../grouped-rows/grouped-rows.tsx';
import type { GroupSizes } from '../grouped-rows/list-grouped-rows.ts';
import { type HabbiconChoice, HabbiconGrid } from './habbicon-grid.tsx';
import styles from './tray-rows.module.css';

interface TrayRowsProps {
  readonly shownGroups: readonly HabbiconGroup[];
  readonly choice: HabbiconChoice;
}

const TRAY_SIZES: GroupSizes = {
  groupWidth: 506,
  sideEdges: 20,
  cell: 50,
  cellGap: 4,
  groupGap: 6,
  heading: 30,
  groupEnd: 8,
  onlyRowEnd: 9,
};

export const TrayRows = (props: TrayRowsProps) => (
  <GroupedRows
    groups={props.shownGroups}
    idOf={({ id }) => id}
    entriesOf={({ habbicons }) => habbicons}
    sizes={TRAY_SIZES}
    styles={styles}
    heading={(group) => <b>{group().title}</b>}
  >
    {(habbicons) => <HabbiconGrid habbicons={habbicons()} choice={props.choice} />}
  </GroupedRows>
);
