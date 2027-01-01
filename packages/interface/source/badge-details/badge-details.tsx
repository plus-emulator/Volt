import type { Badge } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import type { BadgeControls } from '../badge-controls.ts';
import cornerStyles from '../pixel-corners/pixel-corners.module.css';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './badge-details.module.css';

interface BadgeDetailsProps {
  readonly badge: Badge;
  readonly controls: BadgeControls;
  readonly isWide?: boolean;
}

const UNCOUNTED_OWNERS = 1000;

export const BadgeDetails = (props: BadgeDetailsProps) => {
  const readText = useWindowTexts();
  const describer = createMemo(() => props.controls.loadDescriber());
  const description = createMemo(() => describer()(props.badge.code));
  return (
    <span class={styles['details']} data-wide={props.isWide ? '' : undefined}>
      <strong>{description().title}</strong>
      <Show when={description().text}>{(text) => <span class={styles['text']}>{text()}</span>}</Show>
      <b class={[styles['rarity'], cornerStyles['cut']]} data-rarity={props.badge.rarity}>
        {readText('badge.rarity.badge', { rarity: readText(`badge.rarity.${props.badge.rarity}`) })}
      </b>
      <Show when={props.badge.ownerCount > 0 && props.badge.ownerCount < UNCOUNTED_OWNERS}>
        <span class={styles['owners']}>{readText('badge.owner_count', { count: props.badge.ownerCount })}</span>
      </Show>
    </span>
  );
};
