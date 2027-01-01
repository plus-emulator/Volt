import { wearBadge } from '@volt/world';
import { Loading } from 'solid-js';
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

interface WornAndChosenProps extends Pick<BadgeBrowserProps, 'controls'> {
  readonly choice: ReturnType<typeof createBadgeChoice>;
}

const WornAndChosen = (props: WornAndChosenProps) => {
  const readText = useWindowTexts();
  return (
    <>
      <div class={styles['worn']}>
        <strong>{readText('inventory.badges.activebadges')}</strong>
        <WornBadges
          slots={props.choice.slots()}
          chosenCode={props.choice.chosenCode()}
          locateBadge={props.controls.locateBadge}
          onChoose={props.choice.setChosenCode}
        />
      </div>
      <div class={styles['chosen']}>
        <Loading>
          <BadgeCommands badge={props.choice.chosenBadge()} slots={props.choice.slots()} controls={props.controls} />
        </Loading>
      </div>
    </>
  );
};

export const BadgeBrowser = (props: BadgeBrowserProps) => {
  const choice = createBadgeChoice(props);
  const { chosenCode, describer, query, rarities, setChosenCode, setQuery, shownBadges, slots, writeNotice } = choice;

  return (
    <div class={styles['frame']}>
      <OwnedBrowser
        things="badges"
        search={<BadgeSearch query={query()} rarities={rarities()} onChange={setQuery} />}
        details={<WornAndChosen choice={choice} controls={props.controls} />}
      >
        <div class={styles['badges']}>
          <Loading>
            <BadgeGrid
              badges={shownBadges()}
              chosenCode={chosenCode()}
              newThings={props.newThings}
              describe={describer()}
              locateBadge={props.controls.locateBadge}
              notice={writeNotice()}
              onSelect={setChosenCode}
              onChoose={(badge) => props.controls.commands.wear(wearBadge(slots(), badge))}
            />
          </Loading>
        </div>
      </OwnedBrowser>
    </div>
  );
};
