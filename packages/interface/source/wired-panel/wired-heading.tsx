import type { WiredCategory } from '@volt/world';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import styles from './wired-panel.module.css';

interface WiredHeadingProps {
  readonly category: WiredCategory;
  readonly title: string;
}

const CATEGORY_TITLES: Readonly<Record<WiredCategory, string>> = {
  trigger: 'Wired trigger',
  action: 'Wired action',
  condition: 'Wired condition',
  selector: 'Wired selector',
  addon: 'Wired add-on',
  variable: 'Wired variable',
};

export const WiredHeading = (props: WiredHeadingProps) => (
  <header class={styles['heading']}>
    <ArtIcon name={`wired-${props.category}`} title="" />
    <span class={styles['category']}>{CATEGORY_TITLES[props.category]}</span>
    <h3 class={styles['name']}>{props.title}</h3>
  </header>
);
