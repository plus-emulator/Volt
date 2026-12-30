import { type Element as SolidElement, Show } from 'solid-js';
import { loadPanelArt } from '../panel-art.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { OwnedThings } from './owned-browser.tsx';
import styles from './owned-grid.module.css';

interface OwnedGridProps {
  readonly things: OwnedThings;
  readonly ownedCount: number | undefined;
  readonly isEmpty: boolean;
  readonly onOpenShop?: (() => void) | undefined;
  readonly children: SolidElement;
}

interface EmptyInventoryProps {
  readonly onOpenShop: () => void;
}

const EmptyInventory = (props: EmptyInventoryProps) => {
  loadPanelArt('empty-inventory');
  return (
    <div class={styles['empty']}>
      <span class={styles['picture']} />
      <div class={styles['copy']}>
        <strong class={styles['title']}>This category is empty</strong>
        <p class={styles['text']}>
          Everything you own is in your rooms, or you have not bought anything yet. Look in the Shop for more.
        </p>
      </div>
      <div class={styles['shop']}>
        <PushButton onPress={props.onOpenShop}>Open Shop</PushButton>
      </div>
    </div>
  );
};

export const OwnedGrid = (props: OwnedGridProps) => (
  <div class={styles['grid']}>
    <Show when={props.isEmpty} fallback={props.children}>
      <Show
        when={props.ownedCount === 0 && props.onOpenShop}
        keyed
        fallback={
          <p class={styles['notice']}>
            {props.ownedCount === undefined ? `Loading your ${props.things}…` : `No ${props.things} found.`}
          </p>
        }
      >
        {(openShop) => <EmptyInventory onOpenShop={openShop} />}
      </Show>
    </Show>
  </div>
);
