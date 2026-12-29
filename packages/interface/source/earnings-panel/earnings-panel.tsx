import type { EarningSource } from '@volt/world';
import { For, onSettled, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { ProgressRow } from '../progress-row/progress-row.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { RewardOffer } from '../reward-offer/reward-offer.tsx';
import { Panel } from '../panel/panel.tsx';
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

export const EarningsPanel = (props: EarningsPanelProps) => {
  const { commands, progress } = props.controls;
  const earnings = followSource(progress, (source) => source.earnings ?? []);
  onSettled(commands.requestEarnings);
  return (
    <Panel title="Earnings" onClose={props.onClose}>
      <div class={styles['earnings']}>
        <span>What you earn waits here until you claim it.</span>
        <div class={styles['sources']}>
          <For each={earnings()} fallback="Nothing is waiting for you.">
            {({ rewards, source }) => (
              <ProgressRow title={SOURCE_TITLES[source]} text="">
                <RewardOffer
                  rewards={rewards}
                  status="ready"
                  controls={props.controls}
                  onClaim={() => commands.claimEarnings(source)}
                />
              </ProgressRow>
            )}
          </For>
        </div>
        <Show when={earnings().length > 1}>
          <PushButton isMainAction onPress={() => commands.claimEarnings()}>
            Claim everything
          </PushButton>
        </Show>
      </div>
    </Panel>
  );
};
