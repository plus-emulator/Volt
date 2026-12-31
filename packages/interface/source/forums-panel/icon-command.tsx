import { ArtIcon } from '../art-icon/art-icon.tsx';
import styles from './icon-command.module.css';

interface IconCommandProps {
  readonly icon: string;
  readonly title: string;
  readonly look?: 'hide' | 'restore' | 'report' | 'quote';
  readonly onPress: () => void;
}

export const IconCommand = (props: IconCommandProps) => (
  <button
    class={styles['command']}
    type="button"
    title={props.title}
    data-look={props.look}
    onClick={() => props.onPress()}
  >
    <ArtIcon name={props.icon} title={props.title} />
  </button>
);
