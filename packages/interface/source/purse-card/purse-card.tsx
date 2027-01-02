import { type Element as SolidElement, Loading, lazy, Show } from 'solid-js';
import { useFirstRoomTexts } from '../first-room-texts.ts';
import { followSource } from '../follow-source.ts';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import type { Landmark } from '../landmarks.ts';
import { PlacedParts } from '../placed-parts/placed-parts.tsx';
import { SettingsMenu } from '../settings-menu/settings-menu.tsx';
import type { SettingsSection } from '../settings-panel/settings-frame.tsx';
import { OpenSeasonalBalances } from '../seasonal-balances/open-seasonal-balances.tsx';
import { ClubButton } from './club-button.tsx';
import { EarningsButton } from './earnings-button.tsx';
import { PurseBalances } from './purse-balances.tsx';
import styles from './purse-card.module.css';

interface PurseCardProps {
  readonly controls: Pick<
    HotelControls,
    'club' | 'contributions' | 'links' | 'locateImage' | 'logOut' | 'progress' | 'purse'
  >;
  readonly children: SolidElement;
  readonly onTogglePanel: (name: 'club' | 'earnings' | 'safety') => void;
  readonly onOpenSettings: (section: SettingsSection) => void;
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
      <div class={styles['purse']} data-part="purse">
        <PurseBalances controls={props.controls} />
        <div class={styles['offers']}>
          <ClubButton controls={props.controls.club} onPress={() => props.onTogglePanel('club')} />
          <EarningsButton progress={props.controls.progress.progress} onPress={() => props.onTogglePanel('earnings')} />
        </div>
        <div class={styles['commands']}>
          <button
            class={styles['help']}
            data-part="purse-help"
            type="button"
            data-landmark={'help' satisfies Landmark}
            title={readText('toolbar.help')}
            onClick={() => props.onTogglePanel('safety')}
          >
            {readText('toolbar.help')}
          </button>
          <button
            class={styles['logout']}
            data-part="purse-logout"
            type="button"
            data-landmark={'logout' satisfies Landmark}
            title={readText('toolbar.logout')}
            onClick={props.controls.logOut}
          >
            <ArtIcon name="logout" title={readText('toolbar.logout')} />
          </button>
          <SettingsMenu openerClass={styles['settings']} onOpen={props.onOpenSettings} />
        </div>
      </div>
      <OpenSeasonalBalances controls={props.controls} />
      <Show when={hasMysteryKeys()}>
        <Loading>
          <MysteryKeys purse={props.controls.purse} />
        </Loading>
      </Show>
      {props.children}
      <PlacedParts parts={props.controls.contributions.parts.purse} place={NO_PLACE} />
    </div>
  );
};
