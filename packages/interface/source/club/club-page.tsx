import type { CataloguePage, Membership } from '@volt/world';
import { createSignal, onCleanup, onSettled, Show } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { PurchaseBar } from '../catalogue-panel/purchase-bar.tsx';
import { describeDuration } from '../describe-duration.ts';
import { followSource } from '../follow-source.ts';
import { ClubOffers } from './club-offers.tsx';
import styles from './club-page.module.css';
import { PaydayFacts } from './payday-facts.tsx';

interface ClubPageProps {
  readonly page: CataloguePage;
  readonly controls: CatalogueControls;
}

const SUCCESS_NOTICE = 'Welcome to the club.';

const describeMembership = ({ elapsedDays, minutesLeft }: Membership): string => {
  if (minutesLeft > 0) return `Your membership lasts another ${describeDuration(minutesLeft)}.`;
  return elapsedDays > 0 ? 'Your membership has ended.' : 'You are not a member yet.';
};

export const ClubPage = (props: ClubPageProps) => {
  const { catalogue } = props.controls;
  const { club, commands } = props.controls.club;
  const [selectedId, setSelectedId] = createSignal<number>();
  const membership = followSource(club, (source) => source.membership);
  const offers = followSource(club, (source) => source.offers ?? []);
  const payday = followSource(club, (source) => source.payday);
  const selectedOffer = () => offers().find(({ id }) => id === selectedId());
  onSettled(commands.requestMembership);
  onCleanup(
    catalogue.subscribe(({ kind }) => {
      if (kind === 'purchaseCompleted') commands.requestMembership();
    }),
  );
  return (
    <div class={styles['club']}>
      <Show when={membership()} fallback="Loading…">
        {(current) => <strong>{describeMembership(current())}</strong>}
      </Show>
      <Show when={payday()}>
        {(next) => <PaydayFacts payday={next()} isMember={(membership()?.minutesLeft ?? 0) > 0} />}
      </Show>
      <ClubOffers
        offers={offers()}
        selectedId={selectedId()}
        locateImage={props.controls.locateImage}
        onSelect={setSelectedId}
      />
      <Show when={selectedId()} keyed>
        <Show when={selectedOffer()}>
          {(offer) => (
            <PurchaseBar page={props.page} offer={offer()} controls={props.controls} successNotice={SUCCESS_NOTICE} />
          )}
        </Show>
      </Show>
    </div>
  );
};
