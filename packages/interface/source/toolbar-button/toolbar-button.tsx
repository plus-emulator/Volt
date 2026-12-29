import type { Element as SolidElement } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import styles from './toolbar-button.module.css';

interface ToolbarButtonProps {
  readonly icon: string;
  readonly title: string;
  readonly isPressed?: boolean;
  readonly children?: SolidElement;
  readonly onPress: () => void;
}

export const ToolbarButton = (props: ToolbarButtonProps) => (
  <button
    class={styles['button']}
    type="button"
    title={props.title}
    aria-label={props.title}
    aria-pressed={props.isPressed ? 'true' : undefined}
    onClick={() => props.onPress()}
  >
    <ArtIcon name={props.icon} title={props.title} />
    {props.children}
  </button>
);
