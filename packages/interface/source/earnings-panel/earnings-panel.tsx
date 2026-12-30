import type { Earning, EarningSource } from '@volt/world';
import { For, onSettled } from 'solid-js';
import { EarningRow } from '../earning-row/earning-row.tsx';
import { followSource } from '../follow-source.ts';
import { loadPanelArt } from '../panel-art.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import type { ProgressControls } from '../progress-controls.ts';
import styles from './earnings-panel.module.css';

interface EarningsPanelProps {
  readonly controls: ProgressControls;
  readonly onClose: () => void;
}

const SOURCE_TITLES: Readonly<Record<EarningSource, string>> = {
  tutorial: 'Tutorial',
  dailyGift: 'Daily gift',
  achievements: 'Achievements',
  marketplace: 'Marketplace',
  club: 'Club payday',
  levels: 'Levels',
  roomBundles: 'Room bundles',
  bonusBag: 'Bonus bag',
  donations: 'Donations',
  surpriseBoxes: 'Surprise boxes',
  snowstorm: 'SnowStorm',
  games: 'Games',
  wiredChests: 'Wired chests',
  agencies: 'Agencies',
};

const OFFICIAL_ORDER: readonly EarningSource[] = [
  'dailyGift',
  'games',
  'wiredChests',
  'achievements',
  'marketplace',
  'club',
  'levels',
  'donations',
  'bonusBag',
  'surpriseBoxes',
  'snowstorm',
  'agencies',
];

const listSources = (earnings: readonly Earning[]): readonly EarningSource[] => [
  ...OFFICIAL_ORDER,
  ...earnings.map(({ source }) => source).filter((source) => !OFFICIAL_ORDER.includes(source)),
];

const EARNINGS_RULES: WindowRules = { size: [422, 536], place: 'center', margins: [35, 6, 6] };

export const EarningsPanel = (props: EarningsPanelProps) => {
  loadPanelArt('earnings');
  const { commands, progress } = props.controls;
  const earnings = followSource(progress, (source) => source.earnings ?? []);
  const findRewards = (source: EarningSource) => earnings().find((earning) => earning.source === source)?.rewards ?? [];
  onSettled(commands.requestEarnings);
  return (
    <Panel title="Earnings" rules={EARNINGS_RULES} onClose={props.onClose}>
      <div class={styles['earnings']}>
        <div class={styles['sources']}>
          <For each={listSources(earnings())}>
            {(source) => (
              <EarningRow
                source={source}
                title={SOURCE_TITLES[source]}
                rewards={findRewards(source)}
                controls={props.controls}
              />
            )}
          </For>
        </div>
        <PushButton isDisabled={earnings().length === 0} onPress={() => commands.claimEarnings()}>
          Claim All
        </PushButton>
      </div>
    </Panel>
  );
};
