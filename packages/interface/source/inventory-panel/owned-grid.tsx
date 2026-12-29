import { type Element as SolidElement, Show } from 'solid-js';
import { Well } from '../well/well.tsx';
import styles from './owned-grid.module.css';

interface OwnedGridProps {
  readonly isEmpty: boolean;
  readonly notice: string;
  readonly children: SolidElement;
}

export const OwnedGrid = (props: OwnedGridProps) => (
  <div class={styles['grid']}>
    <Show when={props.isEmpty} fallback={<Well>{props.children}</Well>}>
      <p class={styles['notice']}>{props.notice}</p>
    </Show>
  </div>
);
