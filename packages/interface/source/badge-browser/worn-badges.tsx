import type { BadgeSlots } from '@volt/world';
import { For, Show } from 'solid-js';
import { IconCell } from '../icon-cell/icon-cell.tsx';
import styles from './worn-badges.module.css';

interface WornBadgesProps {
  readonly slots: BadgeSlots;
  readonly chosenCode: string | undefined;
  readonly locateBadge: (code: string) => string;
  readonly onChoose: (code: string) => void;
}

export const WornBadges = (props: WornBadgesProps) => (
  <ul class={styles['slots']} aria-label="Badges you wear">
    <For each={props.slots}>
      {(badge) => (
        <li class={[styles['slot'], !badge && styles['empty']]}>
          <Show when={badge}>
            {(worn) => (
              <IconCell
                title=""
                label={`Worn badge ${worn().code}`}
                iconUrl={props.locateBadge(worn().code)}
                isSelected={worn().code === props.chosenCode}
                onSelect={() => props.onChoose(worn().code)}
              />
            )}
          </Show>
        </li>
      )}
    </For>
  </ul>
);
