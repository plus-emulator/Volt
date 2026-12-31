import { PushButton } from '../push-button/push-button.tsx';
import { SearchingIcon } from '../searching-icon/searching-icon.tsx';
import { useWiredTexts } from '../wired-texts.tsx';
import styles from './transactions-window.module.css';

interface TransactionsTopProps {
  readonly chestId: number | undefined;
  readonly roomId: number;
  readonly isSearching: boolean;
  readonly onRefresh: () => void;
}

export const TransactionsTop = (props: TransactionsTopProps) => {
  const text = useWiredTexts();
  const isForRoom = () => props.chestId === undefined;
  return (
    <div class={styles['top']}>
      <dl class={styles['facts']}>
        <dt>{text('wiredchests.logs.list_type')}</dt>
        <dd>{text(isForRoom() ? 'wiredchests.logs.type.1' : 'wiredchests.logs.type.0')}</dd>
        <dt>{text(isForRoom() ? 'wiredchests.logs.room_id' : 'wiredchests.logs.chest_id')}</dt>
        <dd>{props.chestId ?? props.roomId}</dd>
      </dl>
      <div class={styles['refresh']}>
        <span class={styles['searching']}>
          <SearchingIcon isSearching={props.isSearching} />
        </span>
        <PushButton onPress={props.onRefresh}>{text('wiredchests.logs.refresh')}</PushButton>
      </div>
    </div>
  );
};
