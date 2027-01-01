import { ArtIcon } from '../art-icon/art-icon.tsx';
import styles from './news-mark.module.css';

export const NewsMark = () => (
  <span class={styles['mark']}>
    <ArtIcon name="friend-news" title="!" />
  </span>
);
