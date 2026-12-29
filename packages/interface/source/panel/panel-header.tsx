import { Show } from 'solid-js';
import styles from './panel.module.css';

interface PanelHeaderProps {
  readonly title: string;
  readonly onDrag: (event: PointerEvent) => void;
  readonly onHelp?: (() => void) | undefined;
  readonly onClose: () => void;
}

export const PanelHeader = (props: PanelHeaderProps) => (
  <header
    class={styles['header']}
    onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
    onPointerMove={(event) => props.onDrag(event)}
  >
    <h2 class={styles['title']}>{props.title}</h2>
    <Show when={props.onHelp}>
      {(showHelp) => (
        <button
          class={[styles['close'], styles['help']]}
          type="button"
          aria-label="Help"
          onPointerDown={(event) => event.stopPropagation()}
          onClick={() => showHelp()()}
        >
          <span class={styles['cross']}>?</span>
        </button>
      )}
    </Show>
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
