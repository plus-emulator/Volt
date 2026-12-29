import { createSignal, createUniqueId, type Element as SolidElement, Loading, Show } from 'solid-js';
import styles from './picker-button.module.css';

interface PickerButtonProps {
  readonly title: string;
  readonly label: string;
  readonly children: (close: () => void) => SolidElement;
}

export const PickerButton = (props: PickerButtonProps) => {
  const pickerId = createUniqueId();
  const [picker, setPicker] = createSignal<HTMLElement>();
  const [isOpen, setOpen] = createSignal(false);
  return (
    <>
      <button class={styles['opener']} type="button" popovertarget={pickerId}>
        {props.title}
      </button>
      <dialog
        ref={setPicker}
        id={pickerId}
        class={styles['picker']}
        popover="auto"
        aria-label={props.label}
        onToggle={(event) => setOpen(event.newState === 'open')}
      >
        <Loading>
          <Show when={isOpen()}>{props.children(() => picker()?.hidePopover())}</Show>
        </Loading>
      </dialog>
    </>
  );
};
