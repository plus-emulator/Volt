import { type Habbicon, type HabbiconSet, type NewThingId, isOwnedHabbicon, listHabbicons } from '@volt/world';
import { createSignal, For, Show } from 'solid-js';
import type { HabbiconControls } from '../habbicon-controls.ts';
import { ProgressBar } from '../progress-bar/progress-bar.tsx';
import { countCollected } from './count-collected.ts';
import { HabbiconCell } from './habbicon-cell.tsx';
import { HabbiconDetails } from './habbicon-details.tsx';
import { Well } from '../well/well.tsx';
import styles from './habbicon-panel.module.css';
import { SetPurchase } from './set-purchase.tsx';

interface HabbiconSetPageProps {
  readonly set: HabbiconSet;
  readonly title: string;
  readonly titles: ReadonlyMap<string, string>;
  readonly newIds: ReadonlySet<NewThingId>;
  readonly controls: HabbiconControls;
}

const canBuySet = (set: HabbiconSet): boolean =>
  set.price.credits + set.price.points > 0 && countCollected(set) < set.habbicons.length;

export const HabbiconSetPage = (props: HabbiconSetPageProps) => {
  const [selectedId, setSelectedId] = createSignal<number>();
  const shown = () => listHabbicons(props.set);
  const findTitle = (habbiconId: number): string => props.titles.get(String(habbiconId)) ?? '';
  return (
    <div class={styles['page']}>
      <h3 class={styles['title']}>{props.title}</h3>
      <ProgressBar label="Collected habbicons" progress={countCollected(props.set)} goal={props.set.habbicons.length} />
      <Show when={canBuySet(props.set)}>
        <SetPurchase set={props.set} controls={props.controls} />
      </Show>
      <Well>
        <div class={styles['cells']}>
          <For each={shown()} keyed={({ id }) => id}>
            {(habbicon) => (
              <HabbiconCell
                habbicon={habbicon()}
                title={findTitle(habbicon().id)}
                isNew={props.newIds.has(habbicon().id)}
                isSelected={selectedId() === habbicon().id}
                loadImage={props.controls.loadImage}
                onSelect={() => setSelectedId(habbicon().id)}
              />
            )}
          </For>
        </div>
      </Well>
      <Show when={selectedId()} keyed fallback={<p>Choose a habbicon to see what you can do with it.</p>}>
        {(habbiconId) => (
          <Show when={shown().find(({ id }) => id === habbiconId)}>
            {(habbicon) => (
              <HabbiconDetails habbicon={habbicon()} title={findTitle(habbiconId)} controls={props.controls} />
            )}
          </Show>
        )}
      </Show>
    </div>
  );
};
