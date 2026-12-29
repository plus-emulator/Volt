import { createUniqueId, type Element as SolidElement } from 'solid-js';
import styles from './toolbar-button.module.css';

export type IconPlace = readonly [start: number, top: number];

interface ToolbarButtonProps {
  readonly icon: SolidElement;
  readonly iconAt?: IconPlace;
  readonly title: string;
  readonly isPressed?: boolean;
  readonly children?: SolidElement;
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
      aria-label={props.title}
      aria-labelledby={`${buttonId} ${countId}`}
      aria-pressed={props.isPressed ? 'true' : undefined}
      onClick={() => props.onPress()}
    >
      {props.icon}
      <span id={countId}>{props.children}</span>
    </button>
  );
};
