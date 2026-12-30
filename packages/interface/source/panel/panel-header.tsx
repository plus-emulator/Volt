import { Show } from 'solid-js';
import { followPointer, type Grip } from './follow-pointer.ts';
import styles from './panel.module.css';

interface PanelHeaderProps {
  readonly title: string;
  readonly grip?: Grip | undefined;
  readonly onMenu?: (() => void) | undefined;
  readonly onHelp?: (() => void) | undefined;
  readonly onClose: () => void;
}

export const PanelHeader = (props: PanelHeaderProps) => (
  <header class={styles['header']} {...followPointer(() => props.grip)}>
    <Show when={props.onMenu}>
      {(openMenu) => (
        <button
          class={[styles['close'], styles['menu']]}
          type="button"
          aria-label="Menu"
          onPointerDown={(event) => event.stopPropagation()}
          onClick={() => openMenu()()}
        >
          <span class={styles['cross']}>≡</span>
        </button>
      )}
    </Show>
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
