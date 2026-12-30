import type { ClubGift } from '@volt/world';
import { createMemo, createSignal, onCleanup, onSettled, Show } from 'solid-js';
import type { CatalogueControls, OfferDescriber } from '../catalogue-controls.ts';
import { REFUSAL_MESSAGES } from '../catalogue-panel/create-purchase.ts';
import { ConfirmationButtons } from '../confirmation-buttons/confirmation-buttons.tsx';
import { type Confirmation, createConfirmation } from '../create-confirmation.ts';
import { describeDuration } from '../describe-duration.ts';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import styles from './club-gifts-page.module.css';

const ROW_HEIGHT = 59;
const MINUTES_PER_DAY = 1440;

const SILENCE_NOTICE = 'The hotel did not answer.';
const TAKEN_NOTICE = 'You find your gift in your inventory.';

interface ClubGiftsPageProps {
  readonly controls: CatalogueControls;
}

const describeAvailable = (availableCount: number, daysUntilNext: number): string => {
  if (availableCount > 0) return `You can choose ${availableCount} ${availableCount === 1 ? 'gift' : 'gifts'}.`;
  return daysUntilNext > 0
    ? `You can choose your next gift in ${describeDuration(daysUntilNext * MINUTES_PER_DAY)}.`
    : 'Club members choose a gift every month.';
};

const describeRule = ({ isUnlocked, neededDays }: ClubGift): string =>
  isUnlocked ? 'Free for you' : `For members of ${describeDuration(neededDays * MINUTES_PER_DAY)} or longer`;

interface GiftListProps {
  readonly gifts: readonly ClubGift[];
  readonly describe: OfferDescriber;
  readonly selectedId: number | undefined;
  readonly canTake: (gift: ClubGift) => boolean;
  readonly onTake: (offerId: number) => void;
}

const GiftList = (props: GiftListProps) => (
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
          <PushButton isDisabled={!props.canTake(gift())} onPress={() => props.onTake(gift().offer.id)}>
            Choose
          </PushButton>
        </span>
      </div>
    )}
  </VirtualGrid>
);

const confirmTaking = ({ catalogue, club }: CatalogueControls): Confirmation => {
  const confirmation = createConfirmation(SILENCE_NOTICE);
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
  return confirmation;
};

export const ClubGiftsPage = (props: ClubGiftsPageProps) => {
  const { club, commands } = props.controls.club;
  const [selectedId, setSelectedId] = createSignal<number>();
  const describer = createMemo(() => props.controls.loadOfferDescriber());
  const listed = followSource(club, ({ gifts }) => gifts);
  const selected = () => listed()?.gifts.find(({ offer }) => offer.id === selectedId());
  const confirmation = confirmTaking(props.controls);
  const canTake = (gift: ClubGift) => (listed()?.availableCount ?? 0) > 0 && gift.isUnlocked;
  const ask = (offerId: number): void => {
    if (confirmation.stage() === 'waiting') return;
    setSelectedId(offerId);
    confirmation.ask();
  };
  const take = (): void => {
    const gift = selected();
    if (gift) confirmation.send(() => commands.takeGift(gift.offer.productCode));
  };
  onSettled(commands.requestGifts);
  return (
    <Show when={listed()} fallback="Loading…">
      {(gifts) => (
        <div class={styles['gifts']}>
          <p class={styles['info']}>{describeAvailable(gifts().availableCount, gifts().daysUntilNext)}</p>
          <div class={styles['rows']}>
            <GiftList
              gifts={gifts().gifts}
              describe={describer()}
              selectedId={selectedId()}
              canTake={canTake}
              onTake={ask}
            />
          </div>
          <output>
            {confirmation.stage() === 'confirming' ? 'Take this as your gift of the month?' : confirmation.notice()}
          </output>
          <Show when={confirmation.stage() !== 'choosing'}>
            <div class={styles['buttons']}>
              <ConfirmationButtons
                title="Choose"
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
