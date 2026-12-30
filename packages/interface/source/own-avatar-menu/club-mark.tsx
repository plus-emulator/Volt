import { ArtIcon } from '../art-icon/art-icon.tsx';
import styles from './club-mark.module.css';

export const ClubMark = () => (
  <span class={styles['mark']}>
    <ArtIcon name="avatar-menu-club" title="(club)" />
  </span>
);
