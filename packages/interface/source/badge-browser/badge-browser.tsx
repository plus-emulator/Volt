import { wearBadge } from '@volt/world';
import { Loading, Show } from 'solid-js';
import type { BadgeControls } from '../badge-controls.ts';
import { OwnedBrowser } from '../inventory-panel/owned-browser.tsx';
import type { NewThingsControls } from '../new-things-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './badge-browser.module.css';
import { BadgeCommands } from './badge-commands.tsx';
import { BadgeGrid } from './badge-grid.tsx';
import { BadgeSearch } from './badge-search.tsx';
import { createBadgeChoice } from './create-badge-choice.ts';
import { WornBadges } from './worn-badges.tsx';

interface BadgeBrowserProps {
  readonly accountId: number;
  readonly controls: BadgeControls;
  readonly newThings: NewThingsControls;
}

export const BadgeBrowser = (props: BadgeBrowserProps) => {
  const readText = useWindowTexts();
  const { chosenBadge, chosenCode, describer, owned, query, setChosenCode, setQuery, shownBadges, slots } =
    createBadgeChoice(props);

  return (
    <div class={styles['frame']}>
      <OwnedBrowser
        things="badges"
        search={<BadgeSearch query={query()} onChange={setQuery} />}
        details={
          <>
            <div class={styles['worn']}>
              <strong>{readText('inventory.badges.activebadges')}</strong>
              <WornBadges
                slots={slots()}
                chosenCode={chosenCode()}
                locateBadge={props.controls.locateBadge}
                onChoose={setChosenCode}
              />
            </div>
            <div class={styles['chosen']}>
              <Loading>
                <Show when={chosenBadge()}>
                  {(badge) => <BadgeCommands badge={badge()} slots={slots()} controls={props.controls} />}
                </Show>
              </Loading>
            </div>
          </>
        }
      >
        <div class={styles['badges']}>
          <Loading>
            <BadgeGrid
              badges={shownBadges()}
              chosenCode={chosenCode()}
              newThings={props.newThings}
              describe={describer()}
              locateBadge={props.controls.locateBadge}
              notice={owned() ? readText('inventory.search.notfound') : 'Loading your badges…'}
              onSelect={setChosenCode}
              onChoose={(badge) => props.controls.wear(wearBadge(slots(), badge))}
            />
          </Loading>
        </div>
      </OwnedBrowser>
    </div>
  );
};
