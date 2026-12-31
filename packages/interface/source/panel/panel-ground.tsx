import styles from './panel.module.css';

interface PanelGroundProps {
  readonly layer: number;
  readonly onClose: () => void;
}

export const PanelGround = (props: PanelGroundProps) => (
  <button
    class={styles['ground']}
    type="button"
    tabindex={-1}
    aria-hidden="true"
    style={{ 'z-index': props.layer }}
    onClick={() => props.onClose()}
  />
);
