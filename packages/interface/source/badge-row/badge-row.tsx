import type { Badge } from '@volt/world';
import { createEffect, createSignal, For, Loading, Show } from 'solid-js';
import type { BadgeControls } from '../badge-controls.ts';
import { BadgeDetails } from '../badge-details/badge-details.tsx';
import { followSource } from '../follow-source.ts';
import styles from './badge-row.module.css';

interface BadgeRowProps {
  readonly accountId: number;
  readonly controls: BadgeControls;
}

export const BadgeRow = (props: BadgeRowProps) => {
  const [describedBadge, setDescribedBadge] = createSignal<Badge | undefined>();
  const worn = followSource(props.controls.badges, (badges) => badges.findWorn(props.accountId));
  const wornBadges = () => worn().filter((badge) => badge !== undefined);
  createEffect(
    () => props.accountId,
    (accountId) => props.controls.requestWorn(accountId),
  );
  return (
    <Show when={wornBadges().length > 0}>
      <div class={styles['row']} onPointerLeave={() => setDescribedBadge(undefined)}>
        <For each={wornBadges()}>
          {(badge) => (
            <button
              class={styles['badge']}
              type="button"
              aria-label={`Badge ${badge.code}`}
              onPointerEnter={() => setDescribedBadge(badge)}
              onFocus={() => setDescribedBadge(badge)}
              onBlur={() => setDescribedBadge(undefined)}
            >
              <img src={props.controls.locateBadge(badge.code)} alt="" decoding="async" />
            </button>
          )}
        </For>
        <Loading>
          <Show when={describedBadge()}>
            {(badge) => (
              <span class={styles['note']} role="tooltip">
                <BadgeDetails badge={badge()} controls={props.controls} />
              </span>
            )}
          </Show>
        </Loading>
      </div>
    </Show>
  );
};
