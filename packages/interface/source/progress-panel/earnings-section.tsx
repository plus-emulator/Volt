import type { EarningSource } from '@volt/world';
import { For, onSettled, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { ProgressRow } from '../progress-row/progress-row.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { RewardOffer } from '../reward-offer/reward-offer.tsx';
import styles from './progress-panel.module.css';
import type { SectionProps } from './section-props.ts';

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
  snowstorm: 'Snowstorm',
  games: 'Games',
  wiredChests: 'Wired chests',
  agencies: 'Agencies',
};

export const EarningsSection = (props: SectionProps) => {
  const { commands, progress } = props.controls;
  const earnings = followSource(progress, (source) => source.earnings ?? []);
  onSettled(commands.requestEarnings);
  return (
    <>
      <p>What you earn waits here until you claim it.</p>
      <div class={styles['rows']}>
        <For each={earnings()} fallback={<p>Nothing is waiting for you.</p>}>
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
        <PushButton onPress={() => commands.claimEarnings()}>Claim everything</PushButton>
      </Show>
    </>
  );
};
