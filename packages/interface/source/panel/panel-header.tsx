import { onSettled, Show, useContext } from 'solid-js';
import { HelpButton } from '../help-button/help-button.tsx';
import { followPointer, type Grip } from './follow-pointer.ts';
import styles from './panel.module.css';
import { AskForTexts } from '../window-text-provider.tsx';

const CloseButton = (props: { readonly onPress: () => void }) => (
  <button
    class={[styles['button'], styles['close']]}
    data-part="close"
    type="button"
    aria-label="Close"
    onPointerDown={(event) => event.stopPropagation()}
    onClick={() => props.onPress()}
  >
    <span class={styles['picture']}>×</span>
  </button>
);

interface PanelHeaderProps {
  readonly title: string;
  readonly subtitle?: string | undefined;
  readonly grip?: Grip | undefined;
  readonly onHelp?: (() => void) | undefined;
  readonly onClose?: (() => void) | undefined;
}

export const PanelHeader = (props: PanelHeaderProps) => {
  const pointer = followPointer(() => props.grip);
  onSettled(useContext(AskForTexts));
  return (
    <header
      class={styles['header']}
      onPointerDown={pointer.onPointerDown}
      onPointerMove={pointer.onPointerMove}
      onLostPointerCapture={pointer.onLostPointerCapture}
    >
      <Show when={props.subtitle}>
        <p class={styles['subtitle']}>{props.subtitle}</p>
      </Show>
      <h2 class={styles['title']} data-part="title">
        {props.title}
      </h2>
      <Show when={props.onHelp}>
        {(showHelp) => <HelpButton class={[styles['button'], styles['help']]} onPress={() => showHelp()()} />}
      </Show>
      <Show when={props.onClose}>{(close) => <CloseButton onPress={() => close()()} />}</Show>
    </header>
  );
};
