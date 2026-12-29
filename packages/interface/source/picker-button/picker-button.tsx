import { createSignal, createUniqueId, type Element as SolidElement, Show } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import styles from './picker-button.module.css';

interface PickerButtonProps {
  readonly look: 'block' | 'field' | 'note';
  readonly icon: string;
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
      <button
        class={[styles['opener'], styles[props.look]]}
        type="button"
        title={props.label}
        aria-label={props.label}
        popovertarget={pickerId}
        style={{ 'anchor-name': `--${pickerId}` }}
      >
        <ArtIcon name={props.icon} title={props.title} />
      </button>
      <dialog
        ref={setPicker}
        id={pickerId}
        class={styles['picker']}
        data-look={props.look}
        style={{ 'position-anchor': `--${pickerId}` }}
        popover="auto"
        aria-label={props.label}
        onToggle={(event) => setOpen(event.newState === 'open')}
      >
        <LoadedPanel>
          <Show when={isOpen()}>{props.children(() => picker()?.hidePopover())}</Show>
        </LoadedPanel>
      </dialog>
    </>
  );
};
