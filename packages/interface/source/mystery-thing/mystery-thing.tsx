import { Show } from 'solid-js';
import styles from './mystery-thing.module.css';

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

export const isMysteryColor = (color: string): color is keyof typeof COLORS => Object.hasOwn(COLORS, color);

interface MysteryThingProps {
  readonly thing: 'box' | 'key';
  readonly color: string;
  readonly isSmall: boolean;
}

export const MysteryThing = (props: MysteryThingProps) => {
  const tint = () => {
    const color = props.color.toLowerCase();
    return isMysteryColor(color) ? COLORS[color] : UNKNOWN_COLOR;
  };
  return (
    <span
      class={styles['thing']}
      data-thing={props.thing}
      data-small={props.isSmall ? '' : undefined}
      style={{ '--tint': tint() }}
    >
      <Show when={props.color}>
        <span class={styles['base']} />
        <span class={styles['overlay']} />
      </Show>
    </span>
  );
};
