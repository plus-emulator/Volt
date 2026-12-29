import type { Element as SolidElement } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import styles from './icon-choice.module.css';

interface IconChoiceProps {
  readonly icon: string;
  readonly title: string;
  readonly isChosen?: boolean;
  readonly menuId?: string;
  readonly children?: SolidElement;
  readonly onPress: () => void;
}

export const IconChoice = (props: IconChoiceProps) => (
  <button
    class={styles['choice']}
    type="button"
    aria-label={props.title}
    aria-pressed={props.isChosen ? 'true' : undefined}
    popovertarget={props.menuId}
    popovertargetaction="hide"
    onClick={() => props.onPress()}
  >
    <ArtIcon name={props.icon} title="" />
    <span>{props.title}</span>
    {props.children}
  </button>
);
