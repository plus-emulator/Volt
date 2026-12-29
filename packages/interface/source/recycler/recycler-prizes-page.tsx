import type { PrizeLevel, RecyclerPrize } from '@volt/world';
import { createMemo, onSettled, Show } from 'solid-js';
import type { FurnitureDescriber } from '../building-controls.ts';
import { BubblePreview } from '../bubble-preview/bubble-preview.tsx';
import { followSource } from '../follow-source.ts';
import { FurnitureRow } from '../furniture-row/furniture-row.tsx';
import type { RecyclerControls } from '../recycler-controls.ts';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import styles from './recycler-page.module.css';

const ROW_HEIGHT = 48;

interface RecyclerPrizesPageProps {
  readonly controls: RecyclerControls;
}

const describePrize = ({ kind, typeId }: RecyclerPrize, describe: FurnitureDescriber) =>
  kind === 'chatStyle' ? { title: 'Chat bubble', iconUrl: '' } : describe({ kind, typeId });

const listPrizes = (levels: readonly PrizeLevel[]) =>
  levels.flatMap(({ odds, prizes }) =>
    prizes.map((prize) => ({ prize, note: odds === 1 ? 'A usual prize' : `Chance of 1 in ${odds}` })),
  );

export const RecyclerPrizesPage = (props: RecyclerPrizesPageProps) => {
  const { building, commands, recycler } = props.controls;
  const describer = createMemo(() => building.loadDescriber());
  const prizes = followSource(recycler, ({ prizeLevels }) => prizeLevels && listPrizes(prizeLevels));
  onSettled(commands.requestPrizes);
  return (
    <div class={styles['prizes']}>
      <Show
        when={prizes()?.length}
        fallback={<p class={styles['notice']}>{prizes() ? 'The recycler has no prizes now.' : 'Loading…'}</p>}
      >
        <VirtualGrid entries={prizes() ?? []} cellHeight={ROW_HEIGHT}>
          {(entry) => (
            <FurnitureRow {...describePrize(entry().prize, describer())} note={entry().note}>
              <Show when={entry().prize.kind === 'chatStyle'}>
                <BubblePreview bubbleStyle={entry().prize.typeId} />
              </Show>
            </FurnitureRow>
          )}
        </VirtualGrid>
      </Show>
    </div>
  );
};
