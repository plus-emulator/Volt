import { type Element as SolidElement, Show } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import { Well } from '../well/well.tsx';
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

const EmptyInventory = (props: Pick<OwnedGridProps, 'things' | 'onOpenShop'>) => (
  <div class={styles['empty']}>
    <span class={styles['picture']} />
    <div class={styles['copy']}>
      <strong class={styles['title']}>{EMPTY_TITLES[props.things]}</strong>
      <p class={styles['text']}>{describeEmptiness(props.things)}</p>
    </div>
    <Show when={props.onOpenShop} keyed>
      {(openShop) => (
        <div class={styles['shop']}>
          <PushButton onPress={openShop}>Open Shop</PushButton>
        </div>
      )}
    </Show>
  </div>
);

export const OwnedGrid = (props: OwnedGridProps) => (
  <div class={styles['grid']}>
    <Show when={props.isEmpty} fallback={<Well>{props.children}</Well>}>
      <Show
        when={props.ownedCount === 0}
        fallback={
          <p class={styles['notice']}>
            {props.ownedCount === undefined ? `Loading your ${props.things}…` : `No ${props.things} found.`}
          </p>
        }
      >
        <EmptyInventory things={props.things} onOpenShop={props.onOpenShop} />
      </Show>
    </Show>
  </div>
);
