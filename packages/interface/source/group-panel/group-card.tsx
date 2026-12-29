import styles from './group-card.module.css';

interface GroupCardProps {
  readonly title: string;
  readonly note: string;
  readonly onOpen: () => void;
}

export const GroupCard = (props: GroupCardProps) => (
  <button class={styles['card']} type="button" onClick={() => props.onOpen()}>
    <b>{props.title}</b>
    <span class={styles['note']}>{props.note}</span>
  </button>
);
