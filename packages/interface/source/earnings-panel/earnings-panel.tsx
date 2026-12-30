import type { Earning, EarningSource } from '@volt/world';
import { For, onSettled } from 'solid-js';
import { EarningRow } from '../earning-row/earning-row.tsx';
import { followSource } from '../follow-source.ts';
import { loadPanelArt } from '../panel-art.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import type { ProgressControls } from '../progress-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './earnings-panel.module.css';

interface EarningsPanelProps {
  readonly controls: ProgressControls;
  readonly onClose: () => void;
}

const SOURCE_KEYS = {
  tutorial: 'earnings.tutorial.label',
  dailyGift: 'earnings.dailygift.label',
  achievements: 'earnings.achievements.label',
  marketplace: 'earnings.marketplace.label',
  club: 'earnings.hc.label',
  levels: 'earnings.levelprogression.label',
  roomBundles: 'earnings.roombundle.label',
  bonusBag: 'earnings.bonusbag.label',
  donations: 'earnings.donations.label',
  surpriseBoxes: 'earnings.surpriseboxes.label',
  snowstorm: 'earnings.snowstorm.label',
  games: 'earnings.games.label',
  wiredChests: 'earnings.wiredchest.label',
  agencies: 'earnings.agency.label',
} as const satisfies Record<EarningSource, string>;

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
  const readText = useWindowTexts();
  const { commands, progress } = props.controls;
  const earnings = followSource(progress, (source) => source.earnings ?? []);
  const findRewards = (source: EarningSource) => earnings().find((earning) => earning.source === source)?.rewards ?? [];
  onSettled(commands.requestEarnings);
  return (
    <Panel title={readText('earnings.title')} rules={EARNINGS_RULES} onClose={props.onClose}>
      <div class={styles['earnings']}>
        <div class={styles['sources']}>
          <For each={listSources(earnings())}>
            {(source) => (
              <EarningRow
                source={source}
                title={readText(SOURCE_KEYS[source])}
                rewards={findRewards(source)}
                controls={props.controls}
              />
            )}
          </For>
        </div>
        <PushButton isDisabled={earnings().length === 0} onPress={() => commands.claimEarnings()}>
          {readText('earning.claim_all')}
        </PushButton>
      </div>
    </Panel>
  );
};
