import type { Progress } from '@volt/world';
import { type Element as SolidElement, Loading, lazy, Show } from 'solid-js';
import { useFirstRoomTexts } from '../first-room-texts.ts';
import { followSource } from '../follow-source.ts';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { CatalogueControls } from '../catalogue-controls.ts';
import type { ContributionList } from '../contribution-list.ts';
import type { PlacedPart } from '../contributions.ts';
import { PlacedParts } from '../placed-parts/placed-parts.tsx';
import { SettingsMenu } from '../settings-menu/settings-menu.tsx';
import { OpenSeasonalBalances } from '../seasonal-balances/open-seasonal-balances.tsx';
import { ClubButton } from './club-button.tsx';
import { EarningsButton } from './earnings-button.tsx';
import { PurseBalances } from './purse-balances.tsx';
import styles from './purse-card.module.css';

interface PurseCardProps {
  readonly controls: Pick<CatalogueControls, 'club' | 'links' | 'purse' | 'locateImage'>;
  readonly logoutUrl: string | undefined;
  readonly parts: ContributionList<PlacedPart<object>>;
  readonly progress: Progress;
  readonly children: SolidElement;
  readonly onTogglePanel: (name: 'club' | 'earnings' | 'safety') => void;
  readonly onOpenSettings: (section: string) => void;
}

const NO_PLACE = {};
const MysteryKeys = lazy(() => import('../mystery-keys/mystery-keys.tsx'), { export: 'MysteryKeys' });

export const PurseCard = (props: PurseCardProps) => {
  const readText = useFirstRoomTexts();
  const hasMysteryKeys = followSource(
    props.controls.purse,
    ({ mysteryKeys }) => mysteryKeys.boxColor !== '' || mysteryKeys.keyColor !== '',
  );
  return (
    <div class={styles['corner']}>
      <div class={styles['purse']}>
        <PurseBalances {...props.controls} />
        <div class={styles['offers']}>
          <ClubButton controls={props.controls.club} onPress={() => props.onTogglePanel('club')} />
          <EarningsButton progress={props.progress} onPress={() => props.onTogglePanel('earnings')} />
        </div>
        <div class={styles['commands']}>
          <button
            class={styles['help']}
            type="button"
            title={readText('toolbar.help')}
            onClick={() => props.onTogglePanel('safety')}
          >
            {readText('toolbar.help')}
          </button>
          <Show when={props.logoutUrl}>
            {(logoutUrl) => (
              <a class={styles['logout']} href={logoutUrl()} target="_top" title={readText('toolbar.logout')}>
                <ArtIcon name="logout" title={readText('toolbar.logout')} />
              </a>
            )}
          </Show>
          <SettingsMenu openerClass={styles['settings']} onOpen={props.onOpenSettings} />
        </div>
      </div>
      <OpenSeasonalBalances {...props.controls} />
      <Show when={hasMysteryKeys()}>
        <Loading>
          <MysteryKeys purse={props.controls.purse} />
        </Loading>
      </Show>
      {props.children}
      <PlacedParts parts={props.parts} place={NO_PLACE} />
    </div>
  );
};
