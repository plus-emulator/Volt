import type { Reward, TalentLevel } from '@volt/world';
import { createMemo, For, Show } from 'solid-js';
import { ProgressBar } from '../progress-bar/progress-bar.tsx';
import type { ProgressControls, ProgressText } from '../progress-controls.ts';
import { ProgressRow } from '../progress-row/progress-row.tsx';
import { RewardOffer } from '../reward-offer/reward-offer.tsx';
import styles from './progress-panel.module.css';

interface TalentLevelCardProps {
  readonly level: TalentLevel;
  readonly description: ProgressText;
  readonly controls: ProgressControls;
}

const PERK_TITLES: Readonly<Record<string, string>> = { CITIZEN: 'You become a citizen', TRADE: 'You may trade' };

export const TalentLevelCard = (props: TalentLevelCardProps) => {
  const { badges, loadFurnitureFinder } = props.controls;
  const describeBadge = createMemo(() => badges.loadAchievementDescriber());
  const findFurniture = createMemo(() => loadFurnitureFinder());
  const rewards = createMemo(() =>
    props.level.furnitureNames.flatMap((className): readonly Reward[] => {
      const furniture = findFurniture()(className);
      return furniture ? [{ ...furniture, amount: 1 }] : [];
    }),
  );
  const describePerks = () => props.level.perks.map((perk) => PERK_TITLES[perk] ?? perk).join(', ');
  return (
    <section>
      <h3 class={styles['heading']}>{props.description.title}</h3>
      <p>{props.description.text}</p>
      <Show when={props.level.perks.length > 0 || rewards().length > 0}>
        <ProgressRow title="Reward" text={describePerks()}>
          <RewardOffer
            rewards={rewards()}
            status={props.level.status === 'finished' ? 'claimed' : 'ahead'}
            controls={props.controls}
          />
        </ProgressRow>
      </Show>
      <For each={props.level.tasks} keyed={({ badgeCode }) => badgeCode}>
        {(task) => (
          <ProgressRow
            iconUrl={badges.locateBadge(task().badgeCode)}
            isAhead={task().status !== 'finished'}
            title={describeBadge()(task().badgeCode).title}
            text={describeBadge()(task().badgeCode).text}
            bar={
              <Show when={task().status === 'open'}>
                <ProgressBar
                  label={describeBadge()(task().badgeCode).title}
                  progress={task().progress}
                  goal={task().goal}
                />
              </Show>
            }
          >
            <Show when={task().status === 'finished'}>✓ Done</Show>
          </ProgressRow>
        )}
      </For>
    </section>
  );
};
