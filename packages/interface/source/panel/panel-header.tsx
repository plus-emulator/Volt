import { Show } from 'solid-js';
import { followPointer, type Grip } from './follow-pointer.ts';
import styles from './panel.module.css';

interface FrameButtonProps {
  readonly kind: 'help' | 'close';
  readonly label: string;
  readonly mark: string;
  readonly onPress: () => void;
}

const FrameButton = (props: FrameButtonProps) => (
  <button
    class={[styles['button'], styles[props.kind]]}
    type="button"
    aria-label={props.label}
    onPointerDown={(event) => event.stopPropagation()}
    onClick={() => props.onPress()}
  >
    <span class={styles['picture']}>{props.mark}</span>
  </button>
);

interface PanelHeaderProps {
  readonly title: string;
  readonly subtitle?: string | undefined;
  readonly grip?: Grip | undefined;
  readonly onHelp?: (() => void) | undefined;
  readonly onClose: () => void;
}

export const PanelHeader = (props: PanelHeaderProps) => (
  <header class={styles['header']} {...followPointer(() => props.grip)}>
    <Show when={props.subtitle}>
      <p class={styles['subtitle']}>{props.subtitle}</p>
    </Show>
    <h2 class={styles['title']}>{props.title}</h2>
    <Show when={props.onHelp}>
      {(showHelp) => <FrameButton kind="help" label="Help" mark="?" onPress={() => showHelp()()} />}
    </Show>
    <FrameButton kind="close" label="Close" mark="×" onPress={() => props.onClose()} />
  </header>
);
