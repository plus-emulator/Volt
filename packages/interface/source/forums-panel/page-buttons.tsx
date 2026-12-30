import { LookButton } from '../look-button/look-button.tsx';
import styles from './page-buttons.module.css';

interface PageButtonsProps {
  readonly pageNumber: number;
  readonly pageCount: number;
  readonly onTurn: (pageNumber: number) => void;
}

export const PageButtons = (props: PageButtonsProps) => {
  const isFirst = () => props.pageNumber <= 0;
  const isLast = () => props.pageNumber >= props.pageCount - 1;
  return (
    <div class={styles['pages']}>
      <LookButton look="thick" isDisabled={isFirst()} onPress={() => props.onTurn(0)}>
        {'<<'}
      </LookButton>
      <LookButton look="thick" isDisabled={isFirst()} onPress={() => props.onTurn(props.pageNumber - 1)}>
        {'<'}
      </LookButton>
      <span class={styles['text']}>
        {props.pageNumber + 1} / {props.pageCount}
      </span>
      <LookButton look="thick" isDisabled={isLast()} onPress={() => props.onTurn(props.pageNumber + 1)}>
        {'>'}
      </LookButton>
      <LookButton look="thick" isDisabled={isLast()} onPress={() => props.onTurn(props.pageCount - 1)}>
        {'>>'}
      </LookButton>
    </div>
  );
};
