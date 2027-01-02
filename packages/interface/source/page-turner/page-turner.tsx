import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './page-turner.module.css';

interface PageTurnerProps {
  readonly pageNumber: number;
  readonly pageCount: number;
  readonly text: string;
  readonly isDisabled?: boolean;
  readonly onTurn: (pageNumber: number) => void;
}

export const PageTurner = (props: PageTurnerProps) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['turner']}>
      <PushButton
        isDisabled={props.isDisabled || props.pageNumber === 0}
        onPress={() => props.onTurn(props.pageNumber - 1)}
      >
        {readText('groups.previous')}
      </PushButton>
      <span>{props.text}</span>
      <PushButton
        isDisabled={props.isDisabled || props.pageNumber + 1 >= props.pageCount}
        onPress={() => props.onTurn(props.pageNumber + 1)}
      >
        {readText('groups.next')}
      </PushButton>
    </div>
  );
};
