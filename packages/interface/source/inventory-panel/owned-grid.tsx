import { type Element as SolidElement, Show } from 'solid-js';
import { loadPanelArt } from '../panel-art.ts';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './owned-grid.module.css';

type OwnedThings = 'furniture' | 'pets' | 'bots';

interface OwnedGridProps {
  readonly things: OwnedThings;
  readonly ownedCount: number | undefined;
  readonly isEmpty: boolean;
  readonly onOpenShop?: (() => void) | undefined;
  readonly children: SolidElement;
}

const EMPTY_TITLES: Readonly<Record<OwnedThings, string>> = {
  furniture: 'This category seems to be empty!',
  pets: 'Where have all the pets gone?',
  bots: 'Sorry, gone fishing!',
};

const describeEmptiness = (things: OwnedThings): string =>
  `You've either placed all your ${things} in your rooms or you haven't bought any yet. Check the shop to see what's available!`;

interface EmptyInventoryProps {
  readonly things: OwnedThings;
  readonly onOpenShop: () => void;
}

const EmptyInventory = (props: EmptyInventoryProps) => {
  loadPanelArt('empty-inventory');
  return (
    <div class={styles['empty']}>
      <span class={styles['picture']} />
      <div class={styles['copy']}>
        <strong class={styles['title']}>{EMPTY_TITLES[props.things]}</strong>
        <p class={styles['text']}>{describeEmptiness(props.things)}</p>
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
        {(openShop) => <EmptyInventory things={props.things} onOpenShop={openShop} />}
      </Show>
    </Show>
  </div>
);
