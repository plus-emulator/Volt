import { Show } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './page-turner.module.css';

interface PageTurnerProps {
  readonly pageNumber: number;
  readonly pageCount: number;
  readonly hotelText?: string;
  readonly isDisabled?: boolean;
  readonly onTurn: (pageNumber: number) => void;
}

export const PageTurner = (props: PageTurnerProps) => {
  const readText = useWindowTexts();
  return (
    <Show when={props.hotelText || props.pageCount > 1 || props.pageNumber > 0}>
      <div class={[styles['turner'], props.hotelText && styles['official']]}>
        <PushButton
          isDisabled={props.isDisabled || props.pageNumber === 0}
          onPress={() => props.onTurn(props.pageNumber - 1)}
        >
          {readText('groups.previous')}
        </PushButton>
        <span>
          {props.hotelText ??
            readText('groups.invite_friends.page', { page: props.pageNumber + 1, pages: props.pageCount })}
        </span>
        <PushButton
          isDisabled={props.isDisabled || props.pageNumber + 1 >= props.pageCount}
          onPress={() => props.onTurn(props.pageNumber + 1)}
        >
          {readText('groups.next')}
        </PushButton>
      </div>
    </Show>
  );
};
