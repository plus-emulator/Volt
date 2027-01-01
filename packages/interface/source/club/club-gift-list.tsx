import type { ClubGift } from '@volt/world';
import type { OfferDescriber } from '../catalogue-controls.ts';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './club-gifts-page.module.css';
import { describeClubDays } from './describe-club-days.ts';
import { ClubGiftPicture } from './club-gift-picture.tsx';

const ROW_HEIGHT = 59;

interface ClubGiftListProps {
  readonly gifts: readonly ClubGift[];
  readonly elapsedDays: number;
  readonly describe: OfferDescriber;
  readonly availableCount: number;
  readonly canTake: (gift: ClubGift) => boolean;
  readonly onTake: (gift: ClubGift) => void;
}

export const ClubGiftList = (props: ClubGiftListProps) => {
  const readText = useWindowTexts();
  const describeRule = (gift: ClubGift): string => {
    const missingDays = gift.neededDays - props.elapsedDays;
    if (!gift.isUnlocked && missingDays > 0) return describeClubDays(readText, 'missing', missingDays);
    return props.availableCount > 0 ? readText('catalog.club_gift.selectable') : '';
  };
  return (
    <VirtualGrid entries={props.gifts} cellHeight={ROW_HEIGHT}>
      {(gift) => (
        <div class={styles['gift']}>
          <span class={styles['picture']}>
            <ClubGiftPicture offer={gift().offer} iconUrl={props.describe(gift().offer).iconUrl} />
          </span>
          <span class={styles['emblem']}>
            <ArtIcon name="club-gift" title="HC" />
          </span>
          <strong class={styles['name']}>{props.describe(gift().offer).title}</strong>
          <span class={styles['description']}>{props.describe(gift().offer).text}</span>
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
