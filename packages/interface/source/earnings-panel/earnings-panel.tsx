import type { EarningSource } from '@volt/world';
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

const EARNING_ROWS = [
  { source: 'dailyGift', titleKey: 'earnings.dailygift.label' },
  { source: 'games', titleKey: 'earnings.games.label' },
  { source: 'wiredChests', titleKey: 'earnings.wiredchest.label' },
  { source: 'achievements', titleKey: 'earnings.achievements.label' },
  { source: 'marketplace', titleKey: 'earnings.marketplace.label' },
  { source: 'club', titleKey: 'earnings.hc.label' },
  { source: 'levels', titleKey: 'earnings.levelprogression.label' },
  { source: 'donations', titleKey: 'earnings.donations.label' },
  { source: 'bonusBag', titleKey: 'earnings.bonusbag.label' },
  { source: 'surpriseBoxes', titleKey: 'earnings.surpriseboxes.label' },
  { source: 'snowstorm', titleKey: 'earnings.snowstorm.label' },
  { source: 'agencies', titleKey: 'earnings.agency.label' },
] as const;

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
          <For each={EARNING_ROWS}>
            {({ source, titleKey }) => (
              <EarningRow
                source={source}
                title={readText(titleKey)}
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
