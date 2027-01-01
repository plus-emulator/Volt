import { type Element as SolidElement, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { LookButton } from '../look-button/look-button.tsx';
import styles from './large-choice.module.css';

interface LargeChoiceProps {
  readonly icon?: string;
  readonly children: SolidElement;
  readonly isDisabled?: boolean;
  readonly onPress: () => void;
}

export const LargeChoice = (props: LargeChoiceProps) => (
  <span class={styles['choice']}>
    <LookButton look="etched" isDisabled={props.isDisabled === true} onPress={props.onPress}>
      <span class={styles['label']}>
        <Show when={props.icon}>{(icon) => <ArtIcon name={icon()} title="" />}</Show>
        {props.children}
      </span>
    </LookButton>
  </span>
);
