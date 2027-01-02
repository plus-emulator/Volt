import { createHelpOpener } from '../help-page-opener.ts';
import type { CataloguePage, ClubOffer, Membership } from '@volt/world';
import { For, onCleanup, onSettled, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { LinkedText } from '../linked-text/linked-text.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { StyledText } from '../styled-text/styled-text.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { MINUTES_PER_DAY } from '../write-duration.ts';
import { ClubOfferCard } from './club-offers.tsx';
import styles from './club-page.module.css';
import { ClubPrice } from './club-price.tsx';
import { MembershipQuestion } from './membership-question.tsx';

interface ClubPageProps {
  readonly page: CataloguePage;
  readonly controls: Pick<
    HotelControls,
    'announcements' | 'catalogue' | 'club' | 'links' | 'locateImage' | 'openHelpPage' | 'purse'
  >;
}

const ClubInvitation = (props: { readonly membership: Membership | undefined }) => {
  const readText = useWindowTexts();
  const minutesLeft = () => props.membership?.minutesLeft ?? 0;
  return (
    <div class={styles['copy']}>
      <Show
        when={minutesLeft() > 0}
        fallback={
          <>
            <strong>{readText('catalog.vip.buy.title')}</strong>
            <span>{readText('catalog.vip.buy.info')}</span>
          </>
        }
      >
        <strong>{readText('catalog.vip.extend.title')}</strong>
        <span>
          <StyledText name="catalog.vip.extend.info" values={{ days: Math.ceil(minutesLeft() / MINUTES_PER_DAY) }} />
        </span>
      </Show>
    </div>
  );
};

interface MembershipCardProps extends ClubPageProps {
  readonly offer: ClubOffer;
  readonly isMember: boolean;
}

const MembershipCard = (props: MembershipCardProps) => {
  const readText = useWindowTexts();
  const describeLength = ({ extraDays, months }: ClubOffer): string =>
    months > 0
      ? readText('catalog.vip.item.header.months', { num_months: months })
      : readText('catalog.vip.item.header.days', { num_days: extraDays });
  return (
    <ClubOfferCard
      page={props.page}
      offer={props.offer}
      title={describeLength(props.offer)}
      price={<ClubPrice price={props.offer} locateImage={props.controls.locateImage} />}
      buyTextKey="catalog.club.button.buy"
      controls={props.controls}
      question={(purchase, onConfirm) => (
        <MembershipQuestion
          offer={props.offer}
          isExtension={props.isMember}
          purchase={purchase}
          locateImage={props.controls.locateImage}
          onHelp={createHelpOpener(props.controls, 'habboclub')}
          onConfirm={onConfirm}
        />
      )}
    >
      <span class={styles['mark']} />
    </ClubOfferCard>
  );
};

export const ClubPage = (props: ClubPageProps) => {
  const readText = useWindowTexts();
  const { catalogue } = props.controls.catalogue;
  const { club, commands } = props.controls.club;
  const membership = followSource(club, (source) => source.membership);
  const offers = followSource(club, (source) => source.offers ?? []);
  loadPanelArt('club-page');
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
      <ClubInvitation membership={membership()} />
      <ul class={styles['cards']}>
        <For each={offers()} keyed={({ id }) => id}>
          {(offer) => (
            <li>
              <MembershipCard
                page={props.page}
                offer={offer()}
                isMember={(membership()?.minutesLeft ?? 0) > 0}
                controls={props.controls}
              />
            </li>
          )}
        </For>
      </ul>
      <p class={styles['center']}>
        <LinkedText markup={readText('catalog.vip.buy.hccenter')} links={props.controls.links} />
      </p>
    </div>
  );
};
