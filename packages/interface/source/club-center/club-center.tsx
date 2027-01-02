import type { Badge } from '@volt/world';
import { createHelpOpener } from '../help-page-opener.ts';
import { onSettled, Show, useContext } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { CLUB_PAGE_LINK } from '../club-controls.ts';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import { LoadedImage } from '../painted-image/painted-image.tsx';
import { PainterProvider } from '../painters.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { StyledText } from '../styled-text/styled-text.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './club-center.module.css';
import { ClubStatus } from './club-status.tsx';
import { PaydayNote } from './payday-note.tsx';

const CLUB_GIFTS_LINK = 'catalog/open/club_gifts';
const PAYDAY_PAGE_LINK = 'habbopages/hcpayday';
const BENEFITS_PAGE_LINK = 'habbopages/habboclub';
const TOWARDS_THE_COVER = 4;
const RANKED_BADGES = ['ACH_VipHC', 'HC']
  .flatMap((group) => [1, 2, 3, 4, 5].map((level) => `${group}${level}`))
  .toReversed();

interface ClubCenterProps {
  readonly controls: Pick<HotelControls, 'badges' | 'club' | 'links' | 'openHelpPage' | 'player'>;
  readonly onClose: () => void;
}

interface ClubCoverProps {
  readonly isMember: boolean;
  readonly figure: string;
  readonly onBuy: () => void;
}

const ClubCover = (props: ClubCoverProps) => {
  const readText = useWindowTexts();
  const { loadFigureImage } = useContext(PainterProvider);
  return (
    <header class={styles['cover']}>
      <span class={styles['logo']}>
        <ArtIcon name="club-cover" title="Habbo Club" />
      </span>
      <span class={styles['buy']}>
        <PushButton isMainAction onPress={() => props.onBuy()}>
          {readText(props.isMember ? 'hccenter.btn.extend' : 'hccenter.btn.buy')}
        </PushButton>
      </span>
      <span class={styles['figure']}>
        <LoadedImage
          source={props.figure}
          load={(figure) => loadFigureImage({ kind: 'player', figure }, TOWARDS_THE_COVER)}
        />
      </span>
    </header>
  );
};

const ClubBenefits = (props: { readonly onOpenPage: () => void }) => {
  const readText = useWindowTexts();
  return (
    <footer class={styles['general']}>
      <div>
        <h3>{readText('hccenter.general.title')}</h3>
        <p>
          <StyledText name="hccenter.general.info" />
        </p>
        <span class={styles['link']}>
          <LinkButton onPress={() => props.onOpenPage()}>{readText('hccenter.general.infolink')}</LinkButton>
        </span>
      </div>
      <span class={styles['illustration']}>
        <ArtIcon name="club-illustration" title="" />
      </span>
    </footer>
  );
};

const ClubGifts = (props: { readonly giftCount: number; readonly onOpen: () => void }) => {
  const readText = useWindowTexts();
  return (
    <section class={styles['gift']}>
      <div>
        <h3>{readText('hccenter.gift.title')}</h3>
        <p>
          {props.giftCount > 0
            ? readText('hccenter.unclaimedgifts', { unclaimedgifts: props.giftCount })
            : readText('hccenter.gift.info')}
        </p>
      </div>
      <span class={styles['gifts']}>
        <PushButton onPress={props.onOpen}>
          {readText(props.giftCount > 0 ? 'hccenter.btn.gifts.redeem' : 'hccenter.btn.gifts.view')}
        </PushButton>
      </span>
    </section>
  );
};

const findClubBadge = (owned: readonly Badge[] = []): string | undefined =>
  RANKED_BADGES.find((code) => owned.some((badge) => badge.code === code));

const CLUB_RULES: WindowRules = { size: [460, 597], place: 'center', margins: [32, 0, -10] };

export const ClubCenter = (props: ClubCenterProps) => {
  loadPanelArt('club-center');
  const readText = useWindowTexts();
  const { club, commands } = props.controls.club;
  const membership = followSource(club, (source) => source.membership);
  const isMember = followSource(club, ({ hasTimeLeft }) => hasTimeLeft);
  const payday = followSource(club, (source) => source.payday);
  const giftCount = followSource(club, (source) => source.gifts?.availableCount ?? 0);
  const figure = followSource(props.controls.player, ({ details }) => details?.figure ?? '');
  const badge = followSource(props.controls.badges.badges, ({ owned }) => findClubBadge(owned));
  const badgeUrl = (): string | undefined => {
    const code = badge();
    return code && props.controls.badges.locateBadge(code);
  };
  const follow = (link: string): void => props.controls.links.follow(link);
  onSettled(() => commands.requestOffers());
  onSettled(() => commands.requestGifts());
  onSettled(() => {
    if (!props.controls.badges.badges.owned) props.controls.badges.commands.requestOwned();
  });
  return (
    <Panel
      title={readText('generic.hccenter')}
      rules={CLUB_RULES}
      onHelp={createHelpOpener(props.controls, 'habboclub')}
      onClose={props.onClose}
    >
      <div class={styles['center']}>
        <ClubCover isMember={isMember()} figure={figure()} onBuy={() => follow(`catalog/open/${CLUB_PAGE_LINK}`)} />
        <ClubStatus membership={membership()} payday={payday()} badgeUrl={badgeUrl()} links={props.controls.links} />
        <section class={styles['special']}>
          <div>
            <h3>{readText('hccenter.special.title')}</h3>
            <p>{readText('hccenter.special.info')}</p>
            <span class={styles['link']}>
              <LinkButton onPress={() => follow(PAYDAY_PAGE_LINK)}>{readText('hccenter.special.infolink')}</LinkButton>
            </span>
          </div>
          <PaydayNote payday={payday()} onOpenPage={() => follow(PAYDAY_PAGE_LINK)} />
        </section>
        <Show when={payday()}>
          <ClubGifts giftCount={isMember() ? giftCount() : 0} onOpen={() => follow(CLUB_GIFTS_LINK)} />
        </Show>
        <ClubBenefits onOpenPage={() => follow(BENEFITS_PAGE_LINK)} />
      </div>
    </Panel>
  );
};
