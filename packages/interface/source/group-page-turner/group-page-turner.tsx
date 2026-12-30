import { PushButton } from '../push-button/push-button.tsx';
import type { TextReader } from '../window-texts.tsx';
import styles from './group-page-turner.module.css';

interface GroupPageTurnerProps {
  readonly pageNumber: number;
  readonly pageCount: number;
  readonly text: string;
  readonly word: TextReader;
  readonly onTurn: (pageNumber: number) => void;
}

export const GroupPageTurner = (props: GroupPageTurnerProps) => (
  <div class={styles['turner']}>
    <PushButton isDisabled={props.pageNumber === 0} onPress={() => props.onTurn(props.pageNumber - 1)}>
      {props.word('groups.previous')}
    </PushButton>
    <span class={styles['text']}>{props.text}</span>
    <PushButton isDisabled={props.pageNumber + 1 >= props.pageCount} onPress={() => props.onTurn(props.pageNumber + 1)}>
      {props.word('groups.next')}
    </PushButton>
  </div>
);
