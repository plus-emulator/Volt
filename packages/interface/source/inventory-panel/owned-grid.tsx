import { type Element as SolidElement, Show } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import { Well } from '../well/well.tsx';
import styles from './owned-grid.module.css';

interface OwnedGridProps {
  readonly things: 'furniture' | 'pets' | 'bots';
  readonly ownedCount: number | undefined;
  readonly isEmpty: boolean;
  readonly onOpenShop?: (() => void) | undefined;
  readonly children: SolidElement;
}

export const OwnedGrid = (props: OwnedGridProps) => (
  <div class={styles['grid']}>
    <Show when={props.isEmpty} fallback={<Well>{props.children}</Well>}>
      <div class={styles['notice']}>
        <p>{props.ownedCount === undefined ? `Loading your ${props.things}…` : `No ${props.things} found.`}</p>
        <Show when={props.ownedCount === 0 && props.onOpenShop} keyed>
          {(openShop) => <PushButton onPress={openShop}>Open Shop</PushButton>}
        </Show>
      </div>
    </Show>
  </div>
);
