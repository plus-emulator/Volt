import type { PrizeLevel, RecyclerPrize } from '@volt/world';
import { createMemo, createSignal, For, onCleanup, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { BubblePreview } from '../bubble-preview/bubble-preview.tsx';
import { IconCell } from '../icon-cell/icon-cell.tsx';
import scrollStyles from '../thin-scrollbar/thin-scrollbar.module.css';
import { VirtualList } from '../virtual-list/virtual-list.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { countColumns, listPrizeRows, measurePrizeRow } from './list-prize-rows.ts';
import styles from './prize-rows.module.css';

const LEVEL_NAMES = {
  1: 'recycler.prizes.category.1',
  2: 'recycler.prizes.category.2',
  3: 'recycler.prizes.category.3',
  4: 'recycler.prizes.category.4',
  5: 'recycler.prizes.category.5',
  6: 'recycler.prizes.category.6',
} as const;
const SCROLLBAR_WIDTH = matchMedia('(pointer: coarse)').matches ? 0 : 9;
const STAR_COLORS = ['bronze', 'silver', 'gold', 'diamond', 'ruby', 'pink', 'green', 'grey'];

const isNamedLevel = (level: number): level is keyof typeof LEVEL_NAMES => level in LEVEL_NAMES;

export type PrizeDescriber = (prize: RecyclerPrize) => { readonly title: string; readonly iconUrl: string };

interface PrizeListProps {
  readonly describe: PrizeDescriber;
  readonly chosen: RecyclerPrize | undefined;
  readonly onChoose: (prize: RecyclerPrize) => void;
}

const LevelHeading = (props: { readonly level: PrizeLevel }) => {
  const readText = useWindowTexts();
  const name = (): string => (isNamedLevel(props.level.level) ? readText(LEVEL_NAMES[props.level.level]) : '');
  return (
    <h4 class={styles['heading']}>
      <ArtIcon name={`prize-star-${STAR_COLORS[props.level.level - 1] ?? 'bronze'}`} title="" />
      {name()}
      <Show when={props.level.level > 1}>
        <span>-</span>
        <em>{readText('recycler.prizes.odds', { odds: `1:${props.level.odds}` })}</em>
      </Show>
    </h4>
  );
};

const PrizeCell = (props: PrizeListProps & { readonly prize: RecyclerPrize }) => {
  const description = createMemo(() => props.describe(props.prize));
  return (
    <IconCell
      title={description().title}
      label={description().title}
      iconUrl={description().iconUrl}
      isSelected={props.chosen === props.prize}
      onSelect={() => props.onChoose(props.prize)}
    >
      <Show when={props.prize.kind === 'chatStyle'}>
        <BubblePreview bubbleStyle={props.prize.typeId} />
      </Show>
    </IconCell>
  );
};

export const PrizeRows = (props: PrizeListProps & { readonly levels: readonly PrizeLevel[] }) => {
  const [columnCount, setColumnCount] = createSignal(0);
  const rows = createMemo(() => (columnCount() > 0 ? listPrizeRows(props.levels, columnCount()) : []));
  const observer = new ResizeObserver(([measured]) => {
    if (measured) setColumnCount(countColumns(measured.contentRect.width - SCROLLBAR_WIDTH));
  });
  onCleanup(() => observer.disconnect());
  const measureRow = (position: number): number => {
    const row = rows()[position];
    return row ? measurePrizeRow(row) : 0;
  };
  return (
    <div ref={(list) => observer.observe(list)} class={[styles['rows'], scrollStyles['thin']]}>
      <Show when={rows().length > 0}>
        <VirtualList
          count={rows().length}
          firstPosition={0}
          likelyRowHeight={measureRow}
          isLastRowOwn={false}
          keyOf={(position) => rows()[position]?.key}
        >
          {(position) => (
            <Show when={rows()[position]}>
              {(row) => (
                <div
                  class={[
                    styles['row'],
                    row().isLater && styles['later'],
                    row().isFirst && styles['first'],
                    row().isLast && styles['last'],
                  ]}
                >
                  <Show when={row().isFirst}>
                    <LevelHeading level={row().level} />
                  </Show>
                  <div class={styles['prizes']}>
                    <For each={row().prizes}>{(prize) => <PrizeCell {...props} prize={prize} />}</For>
                  </div>
                </div>
              )}
            </Show>
          )}
        </VirtualList>
      </Show>
    </div>
  );
};
