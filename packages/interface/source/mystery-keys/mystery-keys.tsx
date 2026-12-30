import type { Purse } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { useFirstRoomTexts } from '../first-room-texts.ts';
import styles from './mystery-keys.module.css';
import { loadPanelArt } from '../panel-art.ts';

const COLORS = {
  purple: '#903b62',
  blue: '#3b6290',
  green: '#62903b',
  yellow: '#a2a129',
  lilac: '#693f8c',
  orange: '#a56c25',
  turquoise: '#289aa2',
  red: '#9a3031',
} as const;

const UNKNOWN_COLOR = '#000';

const isNamedColor = (color: string): color is keyof typeof COLORS => Object.hasOwn(COLORS, color);

interface MysteryKeysProps {
  readonly purse: Purse;
}

interface HeldThingProps {
  readonly thing: 'box' | 'key';
  readonly color: string;
  readonly isSmall: boolean;
}

const HeldThing = (props: HeldThingProps) => {
  const readText = useFirstRoomTexts();
  const look = () => {
    const color = props.color.toLowerCase();
    return isNamedColor(color)
      ? { tint: COLORS[color], title: readText(`mysterybox.tracker.${props.thing}.${color}`) }
      : { tint: UNKNOWN_COLOR, title: undefined };
  };
  return (
    <span
      class={props.isSmall ? styles['small'] : styles['slot']}
      data-thing={props.thing}
      title={look().title}
      style={{ '--tint': look().tint }}
    >
      <Show when={props.color}>
        <span class={styles['base']} />
        <span class={styles['overlay']} />
      </Show>
    </span>
  );
};

export const MysteryKeys = (props: MysteryKeysProps) => {
  loadPanelArt('mystery-keys');
  const readText = useFirstRoomTexts();
  const keys = followSource(props.purse, ({ mysteryKeys }) => mysteryKeys);
  const [isFolded, setIsFolded] = createSignal(false);
  return (
    <section
      class={styles['tracker']}
      data-folded={isFolded() ? '' : undefined}
      aria-label={readText('mysterybox.tracker.title')}
    >
      <h3 class={styles['title']}>{readText('mysterybox.tracker.title')}</h3>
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
        <p class={styles['description']}>{readText('mysterybox.tracker.description')}</p>
        <span class={styles['slots']}>
          <HeldThing thing="box" color={keys().boxColor} isSmall={false} />
          <HeldThing thing="key" color={keys().keyColor} isSmall={false} />
        </span>
      </Show>
    </section>
  );
};
