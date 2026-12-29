import type { Element as SolidElement } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import styles from './me-menu.module.css';

interface MeMenuChoiceProps {
  readonly menuId: string;
  readonly icon: string;
  readonly title: string;
  readonly children?: SolidElement;
  readonly onPress: () => void;
}

export const MeMenuChoice = (props: MeMenuChoiceProps) => (
  <button
    class={styles['choice']}
    type="button"
    aria-label={props.title}
    popovertarget={props.menuId}
    popovertargetaction="hide"
    onClick={() => props.onPress()}
  >
    <ArtIcon name={props.icon} title="" />
    <span>{props.title}</span>
    {props.children}
  </button>
);
