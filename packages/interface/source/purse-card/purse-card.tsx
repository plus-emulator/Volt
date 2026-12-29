import type { Purse } from '@volt/world';
import { createSignal, For, onCleanup } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { CatalogueControls } from '../catalogue-controls.ts';
import type { ContributionList } from '../contribution-list.ts';
import type { PlacedPart } from '../contributions.ts';
import { CREDITS_IMAGE, findPointsName, locatePointsImage } from '../currency.ts';
import { PlacedParts } from '../placed-parts/placed-parts.tsx';
import styles from './purse-card.module.css';

interface PurseCardProps {
  readonly controls: Pick<CatalogueControls, 'purse' | 'locateImage'>;
  readonly parts: ContributionList<PlacedPart<object>>;
  readonly onTogglePanel: (name: 'safety' | 'settings') => void;
}

const NO_PLACE = {};

const listBalances = ({ credits, points }: Purse) => [
  { name: 'credits', amount: credits, image: CREDITS_IMAGE },
  ...Array.from(points, ([pointsType, amount]) => ({
    name: findPointsName(pointsType),
    amount,
    image: locatePointsImage(pointsType),
  })),
];

export const PurseCard = (props: PurseCardProps) => {
  const { locateImage, purse } = props.controls;
  const [balances, setBalances] = createSignal(listBalances(purse));
  onCleanup(purse.subscribe(() => setBalances(listBalances(purse))));
  return (
    <div class={styles['corner']}>
      <div class={styles['purse']}>
        <ul class={styles['balances']} aria-label="Your purse">
          <For each={balances()}>
            {({ amount, image, name }) => (
              <li class={styles['balance']} data-currency={name} title={name}>
                {amount}
                <img src={locateImage(image)} alt={name} />
              </li>
            )}
          </For>
        </ul>
        <div class={styles['commands']}>
          <button class={styles['help']} type="button" onClick={() => props.onTogglePanel('safety')}>
            Help
          </button>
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
      <PlacedParts parts={props.parts} place={NO_PLACE} />
    </div>
  );
};
