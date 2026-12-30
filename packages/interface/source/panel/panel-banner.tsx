import styles from './panel.module.css';

export const PanelBanner = (props: { readonly height: number }) => (
  <span class={styles['banner']} style={{ 'block-size': `${props.height}px` }} aria-hidden="true">
    <span class={styles['shade']} />
  </span>
);
