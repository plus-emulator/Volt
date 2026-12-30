import type { TextReader } from '../window-texts.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './groups-panel.module.css';

interface GroupPagingProps {
  readonly pageNumber: number;
  readonly pageCount: number;
  readonly word: TextReader;
  readonly onTurn: (pageNumber: number) => void;
}

export const GroupPaging = (props: GroupPagingProps) => (
  <div class={styles['paging']}>
    <PushButton isDisabled={props.pageNumber === 0} onPress={() => props.onTurn(props.pageNumber - 1)}>
      {props.word('groups.previous')}
    </PushButton>
    <span class={styles['pageNumber']}>
      {props.pageNumber + 1} / {props.pageCount}
    </span>
    <PushButton isDisabled={props.pageNumber + 1 >= props.pageCount} onPress={() => props.onTurn(props.pageNumber + 1)}>
      {props.word('groups.next')}
    </PushButton>
  </div>
);
