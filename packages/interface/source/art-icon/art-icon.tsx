import styles from './art-icon.module.css';

interface ArtIconProps {
  readonly name: string;
  readonly title: string;
}

export const ArtIcon = (props: ArtIconProps) => (
  <span class={styles['icon']} style={{ '--icon': `var(--icon-${props.name})` }}>
    {props.title}
  </span>
);
