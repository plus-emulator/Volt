import type { ClubGift } from '@volt/world';
import { createMemo, createSignal, onCleanup, onSettled, Show } from 'solid-js';
import { describePurchaseRefusal } from '../catalogue-panel/create-purchase.ts';
import { PurchaseAlert } from '../catalogue-panel/purchase-alert.tsx';
import { createConfirmation } from '../create-confirmation.ts';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { ClubGiftList } from './club-gift-list.tsx';
import styles from './club-gifts-page.module.css';
import { describeClubDays } from './describe-club-days.ts';
import { ClubGiftQuestion } from './club-gift-question.tsx';

interface ClubGiftsPageProps {
  readonly controls: Pick<HotelControls, 'catalogue' | 'club'>;
}

interface GiftCountTextProps {
  readonly availableCount: number;
  readonly daysUntilNext: number;
  readonly isMember: boolean;
}

const GiftCountText = (props: GiftCountTextProps) => {
  const readText = useWindowTexts();
  const describe = (): string => {
    if (props.availableCount > 0) return readText('catalog.club_gift.available', { amount: props.availableCount });
    if (props.daysUntilNext > 0) return readText('catalog.club_gift.days_until_next', { days: props.daysUntilNext });
    return readText(props.isMember ? 'catalog.club_gift.not_available' : 'catalog.club_gift.no_club');
  };
  return <p class={styles['info']}>{describe()}</p>;
};

const createGiftChoice = ({ catalogue: { catalogue }, club }: Pick<HotelControls, 'catalogue' | 'club'>) => {
  const [chosen, setChosen] = createSignal<ClubGift>();
  const readText = useWindowTexts();
  const confirmation = createConfirmation(() => describePurchaseRefusal(readText, 'unavailable'));
  const ask = (gift: ClubGift): void => {
    if (confirmation.stage() === 'waiting') return;
    setChosen(gift);
    confirmation.ask();
  };
  const take = (): void => {
    const gift = chosen();
    if (gift) confirmation.send(() => club.commands.takeGift(gift.offer.productCode));
  };
  onCleanup(
    club.club.subscribe((change) => {
      if (change === 'giftTaken') confirmation.settle('');
    }),
  );
  onCleanup(
    catalogue.subscribe((change) => {
      if (change.kind === 'purchaseRefused') confirmation.settle(describePurchaseRefusal(readText, change.reason));
    }),
  );
  return { ask, chosen, confirmation, take };
};

export const ClubGiftsPage = (props: ClubGiftsPageProps) => {
  loadPanelArt('club-page');
  const readText = useWindowTexts();
  const { club, commands } = props.controls.club;
  const describer = createMemo(() => props.controls.catalogue.loadOfferDescriber());
  const listed = followSource(club, ({ gifts }) => gifts);
  const elapsedDays = followSource(club, ({ membership }) => membership?.elapsedDays ?? 0);
  const isMember = followSource(club, ({ membership }) => (membership?.minutesLeft ?? 0) > 0);
  const { ask, chosen, confirmation, take } = createGiftChoice(props.controls);
  const canTake = (gift: ClubGift) => (listed()?.availableCount ?? 0) > 0 && gift.isUnlocked;
  onSettled(commands.requestGifts);
  return (
    <Show when={listed()} fallback={readText('generic.loading')}>
      {(gifts) => (
        <div class={styles['gifts']}>
          <GiftCountText
            availableCount={gifts().availableCount}
            daysUntilNext={gifts().daysUntilNext}
            isMember={isMember()}
          />
          <div class={styles['rows']}>
            <ClubGiftList
              gifts={gifts().gifts}
              elapsedDays={elapsedDays()}
              describe={describer()}
              availableCount={gifts().availableCount}
              canTake={canTake}
              onTake={ask}
            />
          </div>
          <p class={styles['past']}>{describeClubDays(readText, 'past', elapsedDays())}</p>
          <Show when={confirmation.stage() !== 'choosing' && chosen()}>
            {(gift) => (
              <ClubGiftQuestion
                offer={gift().offer}
                gift={describer()(gift().offer)}
                confirmation={confirmation}
                onConfirm={take}
              />
            )}
          </Show>
          <PurchaseAlert notice={confirmation.notice()} onClose={confirmation.cancel} />
        </div>
      )}
    </Show>
  );
};
