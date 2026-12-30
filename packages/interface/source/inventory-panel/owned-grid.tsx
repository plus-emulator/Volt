import { type Element as SolidElement, Show } from 'solid-js';
import { loadPanelArt } from '../panel-art.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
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
  const readText = useWindowTexts();
  loadPanelArt('empty-inventory');
  return (
    <div class={styles['empty']}>
      <span class={styles['picture']} />
      <div class={styles['copy']}>
        <strong class={styles['title']}>{readText('inventory.empty.title')}</strong>
        <p class={styles['text']}>{readText('inventory.empty.desc')}</p>
      </div>
      <div class={styles['shop']}>
        <PushButton onPress={props.onOpenShop}>{readText('inventory.open.catalog')}</PushButton>
      </div>
    </div>
  );
};

export const OwnedGrid = (props: OwnedGridProps) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['grid']}>
      <Show when={props.isEmpty} fallback={props.children}>
        <Show
          when={props.ownedCount === 0 && props.onOpenShop}
          keyed
          fallback={
            <p class={styles['notice']}>
              {props.ownedCount === undefined ? `Loading your ${props.things}…` : readText('inventory.search.notfound')}
            </p>
          }
        >
          {(openShop) => <EmptyInventory onOpenShop={openShop} />}
        </Show>
      </Show>
    </div>
  );
};
