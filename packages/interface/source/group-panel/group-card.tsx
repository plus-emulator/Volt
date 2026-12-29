import { ArtIcon } from '../art-icon/art-icon.tsx';
import styles from './group-card.module.css';

interface GroupCardProps {
  readonly icon: string;
  readonly title: string;
  readonly note: string;
  readonly onOpen: () => void;
}

export const GroupCard = (props: GroupCardProps) => (
  <button class={styles['card']} type="button" onClick={() => props.onOpen()}>
    <ArtIcon name={props.icon} title="" />
    <b>{props.title}</b>
    <span class={styles['note']}>{props.note}</span>
  </button>
);
