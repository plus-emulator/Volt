import type { PlayerProfile } from '@volt/world';
import { For, Show } from 'solid-js';
import { describeDate, describeElapsed } from '../describe-time.ts';
import styles from './profile-facts.module.css';

interface ProfileFactsProps {
  readonly shown: PlayerProfile;
}

export const ProfileFacts = (props: ProfileFactsProps) => {
  const describeBadgeCount = () => {
    const { badgeCount, badgeRank } = props.shown;
    return badgeRank === undefined ? badgeCount : `${badgeCount} (#${badgeRank})`;
  };
  const facts = () => [
    { name: 'Friends', value: props.shown.friendCount },
    { name: 'Level', value: props.shown.level },
    { name: 'Achievement score', value: props.shown.achievementScore },
    { name: 'Badges', value: describeBadgeCount() },
    ...props.shown.rarityCounts.map(({ badgeCount, rarity }) => ({ name: `${rarity} badges`, value: badgeCount })),
  ];
  return (
    <div class={styles['facts']}>
      <p class={styles['motto']}>{props.shown.motto}</p>
      <p class={styles['fact']}>
        {props.shown.isOnline ? 'Online now' : `Last visit ${describeElapsed(props.shown.secondsSinceVisit)}`}
      </p>
      <Show when={props.shown.registeredOn}>
        {(registeredOn) => <p class={styles['fact']}>Here since {describeDate(registeredOn())}</p>}
      </Show>
      <dl class={styles['numbers']}>
        <For each={facts()}>
          {({ name, value }) => (
            <>
              <dt class={styles['name']}>{name}</dt>
              <dd class={styles['number']}>{value}</dd>
            </>
          )}
        </For>
      </dl>
    </div>
  );
};
