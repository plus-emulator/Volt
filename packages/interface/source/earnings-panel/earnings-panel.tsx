import type { EarnedKind, EarningSource } from '@volt/world';
import { createMemo, For, onSettled } from 'solid-js';
import { EarningRow } from '../earning-row/earning-row.tsx';
import { followSource } from '../follow-source.ts';
import { LookButton } from '../look-button/look-button.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import type { ProgressControls } from '../progress-controls.ts';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './earnings-panel.module.css';

interface EarningsPanelProps {
  readonly controls: ProgressControls;
  readonly onClose: () => void;
}

interface EarningChoice {
  readonly source: EarningSource;
  readonly titleKey: WindowTextKey;
  readonly kinds: readonly EarnedKind[];
}

const EARNING_ROWS: readonly EarningChoice[] = [
  { source: 'dailyGift', titleKey: 'earnings.dailygift.label', kinds: ['duckets'] },
  { source: 'games', titleKey: 'earnings.games.label', kinds: ['credits'] },
  { source: 'wiredChests', titleKey: 'earnings.wiredchest.label', kinds: ['credits'] },
  { source: 'achievements', titleKey: 'earnings.achievements.label', kinds: ['duckets', 'credits'] },
  { source: 'marketplace', titleKey: 'earnings.marketplace.label', kinds: ['credits'] },
  { source: 'club', titleKey: 'earnings.hc.label', kinds: ['credits'] },
  { source: 'levels', titleKey: 'earnings.levelprogression.label', kinds: ['duckets', 'credits'] },
  { source: 'donations', titleKey: 'earnings.donations.label', kinds: ['credits'] },
  { source: 'bonusBag', titleKey: 'earnings.bonusbag.label', kinds: ['products'] },
  { source: 'surpriseBoxes', titleKey: 'earnings.surpriseboxes.label', kinds: ['duckets', 'credits'] },
  { source: 'snowstorm', titleKey: 'earnings.snowstorm.label', kinds: ['duckets', 'products'] },
  { source: 'agencies', titleKey: 'earnings.agency.label', kinds: ['credits'] },
];

const EARNINGS_RULES: WindowRules = { size: [422, 536], place: 'center', margins: [35, 6, 6] };

export const EarningsPanel = (props: EarningsPanelProps) => {
  loadPanelArt('earnings');
  const readText = useWindowTexts();
  const { commands, progress } = props.controls;
  const earnings = followSource(progress, (source) => source.earnings ?? []);
  const findAmounts = (source: EarningSource) => earnings().find((earning) => earning.source === source)?.amounts;
  const rows = createMemo(() =>
    EARNING_ROWS.filter(({ source }) => source !== 'wiredChests' || findAmounts(source) !== undefined),
  );
  onSettled(commands.requestEarnings);
  return (
    <Panel title={readText('earnings.title')} rules={EARNINGS_RULES} onClose={props.onClose}>
      <div class={styles['earnings']}>
        <div class={styles['sources']}>
          <For each={rows()}>
            {({ kinds, source, titleKey }) => (
              <EarningRow
                source={source}
                title={readText(titleKey)}
                kinds={kinds}
                amounts={findAmounts(source)}
                onClaim={() => commands.claimEarnings(source)}
              />
            )}
          </For>
        </div>
        <LookButton look="thick" isDisabled={earnings().length === 0} onPress={() => commands.claimEarnings()}>
          {readText('earning.claim_all')}
        </LookButton>
      </div>
    </Panel>
  );
};
