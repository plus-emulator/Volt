import type { Badge } from '@volt/world';
import { createEffect, createSignal, type Element as SolidElement, For, Show } from 'solid-js';
import type { BadgeControls } from '../badge-controls.ts';
import { followSource } from '../follow-source.ts';
import styles from './badge-row.module.css';
import { WornBadge } from './worn-badge.tsx';

interface BadgeRowProps {
  readonly accountId: number;
  readonly controls: BadgeControls;
  readonly children?: SolidElement;
}

export const BadgeRow = (props: BadgeRowProps) => {
  const [describedBadge, setDescribedBadge] = createSignal<Badge | undefined>();
  const worn = followSource(props.controls.badges, (badges) => badges.findWorn(props.accountId));
  createEffect(
    () => props.accountId,
    (accountId) => props.controls.commands.requestWorn(accountId),
  );
  return (
    <div class={styles['row']} onPointerLeave={() => setDescribedBadge(undefined)}>
      {props.children}
      <For each={worn()}>
        {(slot) => (
          <Show when={slot} fallback={<span class={styles['badge']} />}>
            {(badge) => (
              <WornBadge
                badge={badge()}
                controls={props.controls}
                isDescribed={describedBadge()?.code === badge().code}
                onDescribe={setDescribedBadge}
              />
            )}
          </Show>
        )}
      </For>
    </div>
  );
};
