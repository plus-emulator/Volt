import { Show } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './page-turner.module.css';

interface PageTurnerProps {
  readonly pageNumber: number;
  readonly pageCount: number;
  readonly onTurn: (pageNumber: number) => void;
}

export const PageTurner = (props: PageTurnerProps) => (
  <Show when={props.pageCount > 1 || props.pageNumber > 0}>
    <div class={styles['turner']}>
      <PushButton isDisabled={props.pageNumber === 0} onPress={() => props.onTurn(props.pageNumber - 1)}>
        Previous
      </PushButton>
      <span>
        Page {props.pageNumber + 1} of {props.pageCount}
      </span>
      <PushButton
        isDisabled={props.pageNumber + 1 >= props.pageCount}
        onPress={() => props.onTurn(props.pageNumber + 1)}
      >
        Next
      </PushButton>
    </div>
  </Show>
);
