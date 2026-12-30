import styles from './groups-panel.module.css';

interface GroupListHeaderProps {
  readonly title: string;
  readonly summary: string;
  readonly settingsTitle: string;
  readonly onOpenSettings: () => void;
}

export const GroupListHeader = (props: GroupListHeaderProps) => (
  <header class={styles['header']}>
    <strong class={styles['title']}>{props.title}</strong>
    <span class={styles['summary']}>{props.summary}</span>
    <button
      class={styles['settings']}
      type="button"
      title={props.settingsTitle}
      aria-label={props.settingsTitle}
      onClick={() => props.onOpenSettings()}
    />
  </header>
);
