import type { ClubGift } from '@volt/world';
import { createMemo, createSignal, onCleanup, onSettled, Show } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { REFUSAL_MESSAGES } from '../catalogue-panel/create-purchase.ts';
import { ConfirmationButtons } from '../confirmation-buttons/confirmation-buttons.tsx';
import { createConfirmation } from '../create-confirmation.ts';
import { followSource } from '../follow-source.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { ClubGiftList } from './club-gift-list.tsx';
import styles from './club-gifts-page.module.css';

const SILENCE_NOTICE = 'The hotel did not answer.';
const TAKEN_NOTICE = 'You find your gift in your inventory.';

interface ClubGiftsPageProps {
  readonly controls: CatalogueControls;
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

const createGiftChoice = ({ catalogue, club }: CatalogueControls) => {
  const [chosen, setChosen] = createSignal<ClubGift>();
  const confirmation = createConfirmation(SILENCE_NOTICE);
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
      if (change === 'giftTaken') confirmation.settle(TAKEN_NOTICE);
    }),
  );
  onCleanup(
    catalogue.subscribe((change) => {
      if (change.kind === 'purchaseRefused') confirmation.settle(REFUSAL_MESSAGES[change.reason]);
    }),
  );
  return { ask, chosen, confirmation, take };
};

export const ClubGiftsPage = (props: ClubGiftsPageProps) => {
  const readText = useWindowTexts();
  const { club, commands } = props.controls.club;
  const describer = createMemo(() => props.controls.loadOfferDescriber());
  const listed = followSource(club, ({ gifts }) => gifts);
  const membership = followSource(club, (source) => source.membership);
  const { ask, chosen, confirmation, take } = createGiftChoice(props.controls);
  const canTake = (gift: ClubGift) => (listed()?.availableCount ?? 0) > 0 && gift.isUnlocked;
  onSettled(commands.requestGifts);
  return (
    <Show when={listed()} fallback="Loading…">
      {(gifts) => (
        <div class={styles['gifts']}>
          <GiftCountText
            availableCount={gifts().availableCount}
            daysUntilNext={gifts().daysUntilNext}
            isMember={(membership()?.minutesLeft ?? 0) > 0}
          />
          <div class={styles['rows']}>
            <ClubGiftList
              gifts={gifts().gifts}
              elapsedDays={membership()?.elapsedDays ?? 0}
              describe={describer()}
              selectedId={chosen()?.offer.id}
              canTake={canTake}
              onTake={ask}
            />
          </div>
          <output>
            {confirmation.stage() === 'confirming' ? readText('catalog.club_gift.confirm') : confirmation.notice()}
          </output>
          <Show when={confirmation.stage() !== 'choosing'}>
            <div class={styles['buttons']}>
              <ConfirmationButtons
                title={readText('catalog.club_gift.select')}
                confirmation={confirmation}
                onStart={() => confirmation.ask()}
                onConfirm={take}
              />
            </div>
          </Show>
        </div>
      )}
    </Show>
  );
};
