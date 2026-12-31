import type { Badge } from '@volt/world';
import { createEffect, createSignal, type Element as SolidElement, For, Loading, Show } from 'solid-js';
import type { BadgeControls } from '../badge-controls.ts';
import { BadgeDetails } from '../badge-details/badge-details.tsx';
import { followSource } from '../follow-source.ts';
import styles from './badge-row.module.css';

interface BadgeRowProps {
  readonly accountId: number;
  readonly controls: BadgeControls;
  readonly children?: SolidElement;
}

const replayGlow = (badge: Element | null): void => {
  for (const glow of badge?.getAnimations({ subtree: true }) ?? []) glow.play();
};

export const BadgeRow = (props: BadgeRowProps) => {
  const [describedBadge, setDescribedBadge] = createSignal<Badge | undefined>();
  const worn = followSource(props.controls.badges, (badges) => badges.findWorn(props.accountId));
  createEffect(
    () => props.accountId,
    (accountId) => props.controls.requestWorn(accountId),
  );
  return (
    <div class={styles['row']} onPointerLeave={() => setDescribedBadge(undefined)}>
      {props.children}
      <For each={worn()}>
        {(slot) => (
          <Show when={slot} fallback={<span class={styles['badge']} />}>
            {(badge) => (
              <button
                class={styles['badge']}
                type="button"
                aria-label={`Badge ${badge().code}`}
                data-rarity={badge().rarity}
                style={{ '--badge-picture': `url("${props.controls.locateBadge(badge().code)}")` }}
                onPointerEnter={(event) => {
                  setDescribedBadge(badge());
                  replayGlow(event.currentTarget);
                }}
                onFocus={() => setDescribedBadge(badge())}
                onBlur={() => setDescribedBadge(undefined)}
              >
                <img
                  src={props.controls.locateBadge(badge().code)}
                  alt=""
                  decoding="async"
                  onLoad={(event) => replayGlow(event.currentTarget.parentElement)}
                />
                <Loading>
                  <Show when={describedBadge()?.code === badge().code}>
                    <span class={styles['note']} role="tooltip">
                      <BadgeDetails badge={badge()} controls={props.controls} />
                    </span>
                  </Show>
                </Loading>
              </button>
            )}
          </Show>
        )}
      </For>
    </div>
  );
};
