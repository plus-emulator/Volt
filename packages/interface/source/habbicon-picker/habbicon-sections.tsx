import { Show } from 'solid-js';
import { VirtualList } from '../virtual-list/virtual-list.tsx';
import scrollStyles from '../thin-scrollbar/thin-scrollbar.module.css';
import styles from './habbicon-picker.module.css';
import { HabbiconSectionRow } from './habbicon-section-row.tsx';
import { type HabbiconRow, measureRows, ROW_HEIGHT } from './list-habbicon-rows.ts';

const SHORTEST_LIST = 46;
const TALLEST_LIST = 244;

interface HabbiconSectionsProps {
  readonly rows: readonly HabbiconRow[];
  readonly findTitle: (code: string) => string;
  readonly onChoose: (habbiconId: number, isKeptOpen: boolean) => void;
}

export const HabbiconSections = (props: HabbiconSectionsProps) => {
  const listHeight = () => Math.min(Math.max(SHORTEST_LIST, measureRows(props.rows) + 2), TALLEST_LIST);
  return (
    <div class={[styles['sections'], scrollStyles['thin']]} style={{ 'block-size': `${listHeight()}px` }}>
      <VirtualList
        count={props.rows.length}
        firstPosition={0}
        likelyRowHeight={ROW_HEIGHT}
        isLastRowOwn={false}
        keyOf={(position) => props.rows[position]?.key}
      >
        {(position) => (
          <Show when={props.rows[position]}>
            {(row) => (
              <HabbiconSectionRow
                row={row()}
                isLater={position > 0}
                findTitle={props.findTitle}
                onChoose={props.onChoose}
              />
            )}
          </Show>
        )}
      </VirtualList>
    </div>
  );
};
