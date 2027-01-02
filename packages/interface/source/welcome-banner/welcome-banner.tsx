import type { Element as SolidElement } from 'solid-js';
import styles from './welcome-banner.module.css';

interface WelcomeBannerProps {
  readonly picture: string;
  readonly children: SolidElement;
}

export const WelcomeBanner = (props: WelcomeBannerProps) => (
  <header class={styles['banner']}>
    <img src={props.picture} alt="" />
    <h3>{props.children}</h3>
  </header>
);
