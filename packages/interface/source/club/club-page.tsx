import type { CataloguePage, ClubOffer, Membership } from '@volt/world';
import { For, onCleanup, onSettled, Show } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { describeDuration } from '../describe-duration.ts';
import { followSource } from '../follow-source.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { ClubOfferCard } from './club-offers.tsx';
import styles from './club-page.module.css';

interface ClubPageProps {
  readonly page: CataloguePage;
  readonly controls: CatalogueControls;
}

const CLUB_CENTER_LINK = 'habboUI/open/hccenter';
const SUCCESS_NOTICE = 'Welcome to the club.';

const describeLength = ({ extraDays, months }: ClubOffer): string =>
  [months > 0 && `${months} ${months === 1 ? 'month' : 'months'}`, extraDays > 0 && `${extraDays} days`]
    .filter(Boolean)
    .join(' and ');

const describeMembership = (membership: Membership | undefined): string => {
  if (!membership || membership.minutesLeft <= 0) return 'Get exclusive clothes and hair styles and so much more!';
  return `Your membership lasts another ${describeDuration(membership.minutesLeft)}.`;
};

export const ClubPage = (props: ClubPageProps) => {
  const { catalogue } = props.controls;
  const { club, commands } = props.controls.club;
  const membership = followSource(club, (source) => source.membership);
  const offers = followSource(club, (source) => source.offers ?? []);
  const isMember = () => (membership()?.minutesLeft ?? 0) > 0;
  loadPanelArt('club-center');
  onSettled(commands.requestOffers);
  onCleanup(
    catalogue.subscribe(({ kind }) => {
      if (kind === 'purchaseCompleted') commands.requestOffers();
    }),
  );
  return (
    <div class={styles['vip']}>
      <Show when={props.page.images[1]}>
        {(image) => (
          <img class={styles['teaser']} src={props.controls.locateImage(`catalogue/${image()}.gif`)} alt="" />
        )}
      </Show>
      <div class={styles['copy']}>
        <strong>{isMember() ? 'Extend HC!' : 'Join HC!'}</strong>
        <span>{describeMembership(membership())}</span>
      </div>
      <ul class={styles['cards']}>
        <For each={offers()} keyed={({ id }) => id}>
          {(offer) => (
            <li>
              <ClubOfferCard
                page={props.page}
                offer={offer()}
                title={describeLength(offer())}
                successNotice={SUCCESS_NOTICE}
                controls={props.controls}
              >
                <span class={styles['mark']} />
              </ClubOfferCard>
            </li>
          )}
        </For>
      </ul>
      <p class={styles['center']}>
        Find out about HC Payday, gifts, benefits and more in the{' '}
        <LinkButton onPress={() => props.controls.links.follow(CLUB_CENTER_LINK)}>HC Center &gt;&gt;</LinkButton>
      </p>
    </div>
  );
};
