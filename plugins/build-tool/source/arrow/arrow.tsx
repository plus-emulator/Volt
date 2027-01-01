import styles from './arrow.module.css';

interface ArrowProps {
  readonly degrees: number;
}

export const Arrow = (props: ArrowProps) => (
  <svg class={styles['arrow']} aria-hidden="true" viewBox="0 0 12 12" style={{ rotate: `${props.degrees}deg` }}>
    <path d="M6 1 L10.5 6 H7.5 V11 H4.5 V6 H1.5 Z" fill="currentColor" />
  </svg>
);
