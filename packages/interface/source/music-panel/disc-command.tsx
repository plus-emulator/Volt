import { ArtIcon } from '../art-icon/art-icon.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './disc-command.module.css';

interface DiscCommandProps {
  readonly icon: string;
  readonly label: string;
  readonly isDisabled?: boolean;
  readonly onPress: () => void;
}

export const DiscCommand = (props: DiscCommandProps) => (
  <span class={styles['command']}>
    <PushButton label={props.label} isDisabled={props.isDisabled} onPress={props.onPress}>
      <ArtIcon name={props.icon} title="" />
    </PushButton>
  </span>
);
