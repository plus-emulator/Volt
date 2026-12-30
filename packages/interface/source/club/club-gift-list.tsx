import type { ClubGift } from '@volt/world';
import { Show } from 'solid-js';
import type { OfferDescriber } from '../catalogue-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './club-gifts-page.module.css';

const ROW_HEIGHT = 59;
const DAYS_PER_MONTH = 31;

interface ClubGiftListProps {
  readonly gifts: readonly ClubGift[];
  readonly elapsedDays: number;
  readonly describe: OfferDescriber;
  readonly selectedId: number | undefined;
  readonly canTake: (gift: ClubGift) => boolean;
  readonly onTake: (gift: ClubGift) => void;
}

export const ClubGiftList = (props: ClubGiftListProps) => {
  const readText = useWindowTexts();
  const describeMissing = (missingDays: number): string => {
    if (missingDays < DAYS_PER_MONTH) return readText('catalog.club_gift.vip_missing', { days: missingDays });
    return readText('catalog.club_gift.vip_missing.long', {
      days: missingDays % DAYS_PER_MONTH,
      months: Math.floor(missingDays / DAYS_PER_MONTH),
    });
  };
  const describeRule = (gift: ClubGift): string => {
    const missingDays = gift.neededDays - props.elapsedDays;
    if (!gift.isUnlocked && missingDays > 0) return describeMissing(missingDays);
    return props.canTake(gift) ? readText('catalog.club_gift.selectable') : '';
  };
  return (
    <VirtualGrid entries={props.gifts} cellHeight={ROW_HEIGHT}>
      {(gift) => (
        <div class={styles['gift']} aria-current={gift().offer.id === props.selectedId ? 'true' : undefined}>
          <span class={styles['picture']}>
            <Show when={props.describe(gift().offer).iconUrl}>
              {(iconUrl) => <img src={iconUrl()} alt="" loading="lazy" />}
            </Show>
          </span>
          <strong class={styles['name']}>{props.describe(gift().offer).title}</strong>
          <span class={styles['rule']}>{describeRule(gift())}</span>
          <span class={styles['take']}>
            <PushButton isDisabled={!props.canTake(gift())} onPress={() => props.onTake(gift())}>
              {readText('catalog.club_gift.select')}
            </PushButton>
          </span>
        </div>
      )}
    </VirtualGrid>
  );
};
