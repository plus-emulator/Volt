import type { PrizeLevel, RecyclerPrize } from '@volt/world';
import { createMemo, For, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { BubblePreview } from '../bubble-preview/bubble-preview.tsx';
import { GroupedRows } from '../grouped-rows/grouped-rows.tsx';
import type { GroupSizes } from '../grouped-rows/list-grouped-rows.ts';
import { IconCell } from '../icon-cell/icon-cell.tsx';
import { IS_TOUCH } from '../is-phone.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './prize-rows.module.css';

const LEVEL_NAMES = {
  1: 'recycler.prizes.category.1',
  2: 'recycler.prizes.category.2',
  3: 'recycler.prizes.category.3',
  4: 'recycler.prizes.category.4',
  5: 'recycler.prizes.category.5',
  6: 'recycler.prizes.category.6',
} as const;
const PRIZE_SIZES: GroupSizes = {
  groupWidth: 348,
  sideEdges: 18,
  cell: IS_TOUCH ? 44 : 38,
  cellGap: 0,
  groupGap: 11,
  heading: 33,
  groupEnd: 7,
  onlyRowEnd: 7,
};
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

export const PrizeRows = (props: PrizeListProps & { readonly levels: readonly PrizeLevel[] }) => (
  <GroupedRows
    groups={props.levels}
    idOf={({ level }) => level}
    entriesOf={({ prizes }) => prizes}
    sizes={PRIZE_SIZES}
    styles={styles}
    heading={(level) => <LevelHeading level={level()} />}
  >
    {(prizes) => (
      <div class={styles['prizes']}>
        <For each={prizes()}>{(prize) => <PrizeCell {...props} prize={prize} />}</For>
      </div>
    )}
  </GroupedRows>
);
