import styles from './panel.module.css';

interface PanelHeaderProps {
  readonly title: string;
  readonly onDrag: (event: PointerEvent) => void;
  readonly onClose: () => void;
}

export const PanelHeader = (props: PanelHeaderProps) => (
  <header
    class={styles['header']}
    onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
    onPointerMove={(event) => props.onDrag(event)}
  >
    <h2 class={styles['title']}>{props.title}</h2>
    <button
      class={styles['close']}
      type="button"
      aria-label="Close"
      onPointerDown={(event) => event.stopPropagation()}
      onClick={() => props.onClose()}
    >
      <span class={styles['cross']}>×</span>
    </button>
  </header>
);
