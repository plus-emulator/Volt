import { DUCKETS, type EarnedKind, type Earning, type EarningSource } from '@volt/world';
import { createMemo, createSignal, For, onSettled, Show } from 'solid-js';
import { EarningRow } from '../earning-row/earning-row.tsx';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { LookButton } from '../look-button/look-button.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { DucketLimitQuestion } from './ducket-limit-question.tsx';
import styles from './earnings-panel.module.css';

interface EarningsPanelProps {
  readonly controls: Pick<HotelControls, 'progress' | 'purse'>;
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

const NO_EARNINGS: readonly Earning[] = [];
const EARNINGS_RULES: WindowRules = { size: [422, 536], place: 'center', margins: [35, 6, 6] };

const countDuckets = (earnings: readonly Earning[], source: EarningSource | undefined): number =>
  earnings
    .filter((earning) => source === undefined || earning.source === source)
    .reduce((sum, { amounts }) => sum + amounts.duckets, 0);

export const EarningsPanel = (props: EarningsPanelProps) => {
  loadPanelArt('earnings', 'reward-pictures');
  const readText = useWindowTexts();
  const { purse } = props.controls;
  const { commands, ducketLimit, progress } = props.controls.progress;
  const [question, setQuestion] = createSignal<{ readonly source: EarningSource | undefined }>();
  const earnings = followSource(progress, (source) => source.earnings ?? NO_EARNINGS);
  const findAmounts = (source: EarningSource) => earnings().find((earning) => earning.source === source)?.amounts;
  const rows = createMemo(() =>
    EARNING_ROWS.filter(({ source }) => source !== 'wiredChests' || findAmounts(source) !== undefined),
  );
  const claim = (source?: EarningSource): void => {
    const duckets = countDuckets(earnings(), source);
    const isAboveLimit = duckets > 0 && duckets + (purse.points.get(DUCKETS) ?? 0) > ducketLimit;
    if (isAboveLimit) setQuestion({ source });
    else commands.claimEarnings(source);
  };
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
                onClaim={() => claim(source)}
              />
            )}
          </For>
        </div>
        <LookButton look="thick" isDisabled={earnings().length === 0} onPress={() => claim()}>
          {readText('earning.claim_all')}
        </LookButton>
      </div>
      <Show when={question()}>
        {(asked) => (
          <DucketLimitQuestion
            onConfirm={() => commands.claimEarnings(asked().source)}
            onClose={() => setQuestion(undefined)}
          />
        )}
      </Show>
    </Panel>
  );
};
