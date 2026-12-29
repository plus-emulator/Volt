import type { Purse } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import styles from './mystery-keys.module.css';
import { loadPanelArt } from '../panel-art.ts';

const COLORS: Readonly<Record<string, string>> = {
  purple: '#903b62',
  blue: '#3b6290',
  green: '#62903b',
  yellow: '#a2a129',
  lilac: '#693f8c',
  orange: '#a56c25',
  turquoise: '#289aa2',
  red: '#9a3031',
};

const UNKNOWN_COLOR = '#000';

interface MysteryKeysProps {
  readonly purse: Purse;
}

interface HeldThingProps {
  readonly thing: 'box' | 'key';
  readonly color: string;
  readonly isSmall: boolean;
}

const describeColor = (color: string): string => color.charAt(0).toUpperCase() + color.slice(1).toLowerCase();

const HeldThing = (props: HeldThingProps) => (
  <span
    class={props.isSmall ? styles['small'] : styles['slot']}
    data-thing={props.thing}
    title={props.color ? `${describeColor(props.color)} ${props.thing === 'box' ? 'Box' : 'Key'}` : undefined}
    style={{ '--tint': COLORS[props.color.toLowerCase()] ?? UNKNOWN_COLOR }}
  >
    <Show when={props.color}>
      <span class={styles['base']} />
      <span class={styles['overlay']} />
    </Show>
  </span>
);

export const MysteryKeys = (props: MysteryKeysProps) => {
  loadPanelArt('mystery-keys');
  const keys = followSource(props.purse, ({ mysteryKeys }) => mysteryKeys);
  const [isFolded, setIsFolded] = createSignal(false);
  return (
    <section class={styles['tracker']} data-folded={isFolded() ? '' : undefined} aria-label="Mystery Box Challenge">
      <h3 class={styles['title']}>Mystery Box Challenge</h3>
      <button
        class={styles['fold']}
        type="button"
        title={isFolded() ? 'Show' : 'Hide'}
        aria-label={isFolded() ? 'Show the mystery box challenge' : 'Hide the mystery box challenge'}
        aria-expanded={isFolded() ? 'false' : 'true'}
        onClick={() => setIsFolded((wasFolded) => !wasFolded)}
      />
      <Show
        when={!isFolded()}
        fallback={
          <span class={styles['held']}>
            <HeldThing thing="box" color={keys().boxColor} isSmall />
            <HeldThing thing="key" color={keys().keyColor} isSmall />
          </span>
        }
      >
        <p class={styles['description']}>Find friends with mystery boxes and keys that match your lock and key.</p>
        <span class={styles['slots']}>
          <HeldThing thing="box" color={keys().boxColor} isSmall={false} />
          <HeldThing thing="key" color={keys().keyColor} isSmall={false} />
        </span>
      </Show>
    </section>
  );
};
