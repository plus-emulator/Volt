import { Show } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './page-turner.module.css';

interface PageTurnerProps {
  readonly pageNumber: number;
  readonly pageCount: number;
  readonly hotelText?: string;
  readonly onTurn: (pageNumber: number) => void;
}

export const PageTurner = (props: PageTurnerProps) => {
  const readText = useWindowTexts();
  return (
    <Show when={props.hotelText || props.pageCount > 1 || props.pageNumber > 0}>
      <div class={[styles['turner'], props.hotelText && styles['official']]}>
        <PushButton isDisabled={props.pageNumber === 0} onPress={() => props.onTurn(props.pageNumber - 1)}>
          {props.hotelText ? readText('groups.previous') : 'Previous'}
        </PushButton>
        <span>{props.hotelText ?? `Page ${props.pageNumber + 1} of ${props.pageCount}`}</span>
        <PushButton
          isDisabled={props.pageNumber + 1 >= props.pageCount}
          onPress={() => props.onTurn(props.pageNumber + 1)}
        >
          {props.hotelText ? readText('groups.next') : 'Next'}
        </PushButton>
      </div>
    </Show>
  );
};
