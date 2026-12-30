import { ArtIcon } from '../art-icon/art-icon.tsx';
import styles from './art-button.module.css';

interface ArtButtonProps {
  readonly icon: string;
  readonly title: string;
  readonly label: string;
  readonly tip?: string;
  readonly closedMenuId?: string;
  readonly onPress: () => void;
}

export const ArtButton = (props: ArtButtonProps) => (
  <button
    class={styles['button']}
    type="button"
    title={props.tip ?? props.label}
    aria-label={props.label}
    popovertarget={props.closedMenuId}
    popovertargetaction={props.closedMenuId ? 'hide' : undefined}
    onClick={() => props.onPress()}
  >
    <ArtIcon name={props.icon} title={props.title} />
  </button>
);
