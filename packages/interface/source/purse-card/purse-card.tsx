import type { Progress } from '@volt/world';
import { type Element as SolidElement, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { CLUB_PAGE_LINK } from '../club-controls.ts';
import type { ContributionList } from '../contribution-list.ts';
import type { PlacedPart } from '../contributions.ts';
import { PlacedParts } from '../placed-parts/placed-parts.tsx';
import { SeasonalBalances } from '../seasonal-balances/seasonal-balances.tsx';
import { ClubButton } from './club-button.tsx';
import { EarningsButton } from './earnings-button.tsx';
import { PurseBalances } from './purse-balances.tsx';
import styles from './purse-card.module.css';

interface PurseCardProps {
  readonly controls: Pick<CatalogueControls, 'catalogue' | 'club' | 'purse' | 'locateImage'>;
  readonly logoutUrl: string | undefined;
  readonly parts: ContributionList<PlacedPart<object>>;
  readonly progress: Progress;
  readonly children: SolidElement;
  readonly onOpenPanel: (name: 'catalogue') => void;
  readonly onTogglePanel: (name: 'earnings' | 'safety' | 'settings') => void;
}

const NO_PLACE = {};

export const PurseCard = (props: PurseCardProps) => {
  const openClubPage = (): void => {
    props.controls.catalogue.wantPage(CLUB_PAGE_LINK);
    props.onOpenPanel('catalogue');
  };
  return (
    <div class={styles['corner']}>
      <div class={styles['purse']}>
        <PurseBalances purse={props.controls.purse} locateImage={props.controls.locateImage} />
        <div class={styles['offers']}>
          <ClubButton controls={props.controls.club} onPress={openClubPage} />
          <EarningsButton progress={props.progress} onPress={() => props.onTogglePanel('earnings')} />
        </div>
        <div class={styles['commands']}>
          <button class={styles['help']} type="button" onClick={() => props.onTogglePanel('safety')}>
            Help
          </button>
          <Show when={props.logoutUrl}>
            {(logoutUrl) => (
              <a class={styles['logout']} href={logoutUrl()} target="_top" title="Log out">
                <ArtIcon name="logout" title="Log out" />
              </a>
            )}
          </Show>
          <button
            class={styles['settings']}
            type="button"
            title="Settings"
            onClick={() => props.onTogglePanel('settings')}
          >
            <ArtIcon name="settings" title="Settings" />
          </button>
        </div>
      </div>
      <SeasonalBalances purse={props.controls.purse} locateImage={props.controls.locateImage} />
      {props.children}
      <PlacedParts parts={props.parts} place={NO_PLACE} />
    </div>
  );
};
