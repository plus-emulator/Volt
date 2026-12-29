import { createSignal, createUniqueId, lazy, Loading, Show } from 'solid-js';
import type { PreferenceControls } from '../preference-controls.ts';
import styles from './bubble-picker.module.css';

const BubblePicker = lazy(() => import('./bubble-picker.tsx'), { export: 'BubblePicker' });

interface OpenBubblePickerProps {
  readonly controls: PreferenceControls;
}

export const OpenBubblePicker = (props: OpenBubblePickerProps) => {
  const pickerId = createUniqueId();
  const [picker, setPicker] = createSignal<HTMLElement>();
  const [isOpen, setOpen] = createSignal(false);
  return (
    <>
      <button class={styles['opener']} type="button" popovertarget={pickerId}>
        Bubble
      </button>
      <dialog
        ref={setPicker}
        id={pickerId}
        class={styles['picker']}
        popover="auto"
        aria-label="Choose your chat bubble"
        onToggle={(event) => setOpen(event.newState === 'open')}
      >
        <Loading>
          <Show when={isOpen()}>
            <BubblePicker controls={props.controls} onChoose={() => picker()?.hidePopover()} />
          </Show>
        </Loading>
      </dialog>
    </>
  );
};
