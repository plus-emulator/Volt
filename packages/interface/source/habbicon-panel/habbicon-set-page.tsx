import { type Habbicon, type HabbiconSet, isOwnedHabbicon, listHabbicons } from '@volt/world';
import { createSignal, For, Show } from 'solid-js';
import type { HabbiconControls } from '../habbicon-controls.ts';
import { ProgressBar } from '../progress-bar/progress-bar.tsx';
import { HabbiconCell } from './habbicon-cell.tsx';
import { HabbiconDetails } from './habbicon-details.tsx';
import styles from './habbicon-panel.module.css';
import { SetPurchase } from './set-purchase.tsx';

interface HabbiconSetPageProps {
  readonly set: HabbiconSet;
  readonly titles: ReadonlyMap<string, string>;
  readonly controls: HabbiconControls;
}

const isCollected = (habbicon: Habbicon): boolean => isOwnedHabbicon(habbicon) || habbicon.state === 'claimable';

const canBuySet = ({ habbicons, price }: HabbiconSet): boolean =>
  price.credits + price.points > 0 && !habbicons.every(isCollected);

export const HabbiconSetPage = (props: HabbiconSetPageProps) => {
  const [selectedId, setSelectedId] = createSignal<number>();
  const shown = () => listHabbicons(props.set);
  const findTitle = (habbiconId: number): string => props.titles.get(String(habbiconId)) ?? '';
  return (
    <>
      <ProgressBar
        label="Collected habbicons"
        progress={props.set.habbicons.filter(isCollected).length}
        goal={props.set.habbicons.length}
      />
      <Show when={canBuySet(props.set)}>
        <SetPurchase set={props.set} controls={props.controls} />
      </Show>
      <div class={styles['cells']}>
        <For each={shown()} keyed={({ id }) => id}>
          {(habbicon) => (
            <HabbiconCell
              habbicon={habbicon()}
              title={findTitle(habbicon().id)}
              isSelected={selectedId() === habbicon().id}
              loadImage={props.controls.loadImage}
              onSelect={() => setSelectedId(habbicon().id)}
            />
          )}
        </For>
      </div>
      <Show when={selectedId()} keyed fallback={<p>Choose a habbicon to see what you can do with it.</p>}>
        {(habbiconId) => (
          <Show when={shown().find(({ id }) => id === habbiconId)}>
            {(habbicon) => (
              <HabbiconDetails habbicon={habbicon()} title={findTitle(habbiconId)} controls={props.controls} />
            )}
          </Show>
        )}
      </Show>
    </>
  );
};
