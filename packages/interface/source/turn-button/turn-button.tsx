import { ArtIcon } from '../art-icon/art-icon.tsx';
import { LookButton } from '../look-button/look-button.tsx';
import styles from './turn-button.module.css';

interface TurnButtonProps {
  readonly children: string;
  readonly isBack?: boolean;
  readonly isDisabled?: boolean;
  readonly onPress: () => void;
}

export const TurnButton = (props: TurnButtonProps) => (
  <LookButton look="etched" isDisabled={props.isDisabled ?? false} onPress={props.onPress}>
    <span class={styles['turn']} data-is-back={props.isBack ? '' : undefined}>
      {props.children}
      <span class={styles['arrow']}>
        <ArtIcon name={props.isBack ? 'help-previous' : 'help-next'} title="" />
      </span>
    </span>
  </LookButton>
);
