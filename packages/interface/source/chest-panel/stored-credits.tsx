import { createMemo, createSignal } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { CoinPicture } from './coin-picture.tsx';
import styles from './stored-credits.module.css';
import { WithdrawField } from './withdraw-field.tsx';

interface StoredCreditsProps {
  readonly controls: Pick<HotelControls, 'contents' | 'room'>;
  readonly furnitureId: number;
  readonly credits: number;
  readonly canWithdraw: boolean;
  readonly onWithdraw: (credits: number) => void;
}

const DARK_CLASS = 'wf_storage_coins1';

export const StoredCredits = (props: StoredCreditsProps) => {
  const { room } = props.controls;
  const { loadFurnitureFinder } = props.controls.contents;
  const readText = useWindowTexts();
  const [wanted, setWanted] = createSignal(1);
  const finder = createMemo(() => loadFurnitureFinder());
  const typeId = followSource(room, ({ floorFurniture }) => floorFurniture.get(props.furnitureId)?.typeId);
  const isDark = () => finder()(DARK_CLASS)?.typeId === typeId();
  return (
    <div class={styles['credits']}>
      <CoinPicture credits={props.credits} isDark={isDark()} />
      <p class={styles['balance']}>
        <span class={styles['label']}>{readText('wiredchests.coin_chest.balance')}</span>
        <b class={styles['amount']}>
          {props.credits}
          <ArtIcon name="chest-credits" title="" />
        </b>
      </p>
      <div class={styles['withdraw']}>
        <WithdrawField
          wanted={wanted()}
          most={props.credits}
          canWithdraw={props.canWithdraw}
          onChange={setWanted}
          onWithdraw={props.onWithdraw}
        />
      </div>
    </div>
  );
};
