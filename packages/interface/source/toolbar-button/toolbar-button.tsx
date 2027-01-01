import { createUniqueId, type Element as SolidElement } from 'solid-js';
import type { FlightGoal } from '../toolbar-flight/fly-to-toolbar.ts';
import styles from './toolbar-button.module.css';

export type IconPlace = readonly [start: number, top: number];

interface ToolbarButtonProps {
  readonly flightGoal?: FlightGoal | undefined;
  readonly icon: SolidElement;
  readonly iconAt?: IconPlace;
  readonly title: string;
  readonly isPressed?: boolean;
  readonly isWaiting?: boolean | undefined;
  readonly children?: SolidElement;
  readonly onApproach?: () => void;
  readonly onPress: () => void;
}

const DEFAULT_ICON_PLACE: IconPlace = [4, 1];

export const ToolbarButton = (props: ToolbarButtonProps) => {
  const buttonId = createUniqueId();
  const countId = createUniqueId();
  const iconPlace = () => props.iconAt ?? DEFAULT_ICON_PLACE;
  return (
    <button
      id={buttonId}
      class={styles['button']}
      type="button"
      style={{
        'anchor-name': `--${buttonId}`,
        '--label-anchor': `--${buttonId}`,
        '--icon-start': iconPlace()[0],
        '--icon-top': iconPlace()[1],
      }}
      data-label={props.title}
      data-flight-goal={props.flightGoal}
      aria-label={props.title}
      aria-labelledby={`${buttonId} ${countId}`}
      aria-disabled={props.isWaiting ? 'true' : undefined}
      aria-pressed={props.isPressed ? 'true' : undefined}
      onPointerEnter={() => props.onApproach?.()}
      onClick={() => props.onPress()}
    >
      {props.icon}
      <span id={countId}>{props.children}</span>
    </button>
  );
};
