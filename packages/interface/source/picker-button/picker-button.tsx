import { createSignal, createUniqueId, Show, type Element as SolidElement } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import styles from './picker-button.module.css';

interface PickerButtonProps {
  readonly look: 'block' | 'field' | 'note';
  readonly icon: string;
  readonly title: string;
  readonly label: string;
  readonly mark?: SolidElement;
  readonly children: (close: () => void) => SolidElement;
}

export const PickerButton = (props: PickerButtonProps) => {
  const pickerId = createUniqueId();
  const [picker, setPicker] = createSignal<HTMLElement>();
  const [isOpen, setOpen] = createSignal(false);
  return (
    <>
      <button
        class={[styles['opener'], styles[props.look]]}
        data-part="opener"
        data-look={props.look}
        type="button"
        title={props.label}
        aria-label={props.label}
        popovertarget={pickerId}
        style={{ 'anchor-name': `--${pickerId}` }}
      >
        <ArtIcon name={props.icon} title={props.title} />
        <Show when={props.mark}>
          <span class={styles['mark']}>{props.mark}</span>
        </Show>
      </button>
      <dialog
        ref={setPicker}
        id={pickerId}
        class={styles['picker']}
        data-part="list"
        data-look={props.look}
        style={{ 'position-anchor': `--${pickerId}` }}
        popover="auto"
        aria-label={props.label}
        onToggle={(event) => setOpen(event.newState === 'open')}
      >
        <LoadedPanel when={isOpen()}>{props.children(() => picker()?.hidePopover())}</LoadedPanel>
      </dialog>
    </>
  );
};
