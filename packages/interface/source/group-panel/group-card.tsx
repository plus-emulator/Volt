import { ArtIcon } from '../art-icon/art-icon.tsx';
import etchedStyles from '../etched-box/etched-box.module.css';
import styles from './group-card.module.css';

interface GroupCardProps {
  readonly icon: string;
  readonly title: string;
  readonly note: string;
  readonly isDisabled: boolean;
  readonly onOpen: () => void;
}

export const GroupCard = (props: GroupCardProps) => (
  <button
    class={[etchedStyles['box'], styles['card']]}
    type="button"
    disabled={props.isDisabled}
    onClick={() => props.onOpen()}
  >
    <ArtIcon name={props.icon} title="" />
    <b>{props.title}</b>
    <span class={styles['note']}>{props.note}</span>
  </button>
);
