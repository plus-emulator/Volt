import type { Membership, Player } from '@volt/world';
import { onSettled, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { CLUB_PAGE_LINK } from '../club-controls.ts';
import { describeDuration } from '../describe-duration.ts';
import { FigureImage } from '../figure-image/figure-image.tsx';
import { followSource } from '../follow-source.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import type { RoomView } from '../room-view.ts';
import styles from './club-center.module.css';
import { PaydayNote } from './payday-note.tsx';

const CLUB_GIFTS_LINK = 'catalog/open/club_gifts';
const BENEFITS = [
  'Massive clothing & colors selection',
  'No interstitial ads',
  'Extra Dances & Chat Styles',
  'Earn double duckets',
  'Plus loads more...',
];

interface ClubCenterProps {
  readonly controls: Pick<CatalogueControls, 'club' | 'links' | 'locateImage'>;
  readonly player: Player;
  readonly loadFigureImage: RoomView['loadFigureImage'];
  readonly onClose: () => void;
}

const describeStatus = (membership: Membership | undefined): readonly [string, string] => {
  if (membership && membership.minutesLeft > 0) {
    return ['HC Status: Active', `Time left: ${describeDuration(membership.minutesLeft)}`];
  }
  if (membership && membership.elapsedDays > 0) {
    return ['HC Status: Expired', `You were a member for ${membership.elapsedDays} days.`];
  }
  return ['HC Status: Inactive', "You have not joined Habbo Club yet. Check out what you're missing..."];
};

interface ClubCoverProps {
  readonly isMember: boolean;
  readonly figure: string;
  readonly loadFigureImage: RoomView['loadFigureImage'];
  readonly onBuy: () => void;
}

const ClubCover = (props: ClubCoverProps) => (
  <header class={styles['cover']}>
    <span class={styles['logo']}>
      <ArtIcon name="club-cover" title="Habbo Club" />
    </span>
    <span class={styles['buy']}>
      <PushButton isMainAction onPress={() => props.onBuy()}>
        {props.isMember ? 'Buy more HC' : 'Buy HC'}
      </PushButton>
    </span>
    <span class={styles['figure']}>
      <FigureImage avatar={{ kind: 'player', figure: props.figure }} loadFigureImage={props.loadFigureImage} />
    </span>
  </header>
);

const ClubBenefits = () => (
  <footer class={styles['general']}>
    <div>
      <h3>More HC Benefits:</h3>
      <ul>
        {BENEFITS.map((benefit) => (
          <li>{benefit}</li>
        ))}
      </ul>
    </div>
    <span class={styles['illustration']}>
      <ArtIcon name="club-illustration" title="" />
    </span>
  </footer>
);

export const ClubCenter = (props: ClubCenterProps) => {
  loadPanelArt('club-center');
  const { club, commands } = props.controls.club;
  const membership = followSource(club, (source) => source.membership);
  const payday = followSource(club, (source) => source.payday);
  const giftCount = followSource(club, (source) => source.gifts?.availableCount ?? 0);
  const figure = followSource(props.player, ({ details }) => details?.figure ?? '');
  const isMember = () => (membership()?.minutesLeft ?? 0) > 0;
  onSettled(() => commands.requestOffers());
  onSettled(() => commands.requestGifts());
  return (
    <Panel title="HC Center" onClose={props.onClose}>
      <div class={styles['center']}>
        <ClubCover
          isMember={isMember()}
          figure={figure()}
          loadFigureImage={props.loadFigureImage}
          onBuy={() => props.controls.links.follow(`catalog/open/${CLUB_PAGE_LINK}`)}
        />
        <section class={styles['status']}>
          <img class={styles['badge']} src={props.controls.locateImage('album1584/HC1.gif')} alt="" />
          <div>
            <h3>{describeStatus(membership())[0]}</h3>
            <p>{describeStatus(membership())[1]}</p>
          </div>
        </section>
        <section class={styles['special']}>
          <div>
            <h3>HC Payday</h3>
            <p>HC members get credits back from catalog purchases each month.</p>
          </div>
          <Show when={payday()}>{(shown) => <PaydayNote payday={shown()} isMember={isMember()} />}</Show>
        </section>
        <section class={styles['gift']}>
          <div>
            <h3>Monthly HC Gift</h3>
            <p>HC members get a free gift every month!</p>
          </div>
          <span class={styles['gifts']}>
            <PushButton onPress={() => props.controls.links.follow(CLUB_GIFTS_LINK)}>
              {giftCount() > 0 ? 'Redeem gifts' : 'View gifts'}
            </PushButton>
          </span>
        </section>
        <ClubBenefits />
      </div>
    </Panel>
  );
};
