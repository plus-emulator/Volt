import { createSignal, createUniqueId, type Element as SolidElement, Show } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import styles from './tab-frame.module.css';

interface TabFrameProps {
  readonly look: 'friend' | 'finder';
  readonly header: (menuId: string) => SolidElement;
  readonly children: (menuId: string) => SolidElement;
  readonly onClose?: () => void;
}

const closeBesideButtons = ({ currentTarget, target }: MouseEvent & { readonly currentTarget: HTMLElement }): void => {
  if (target instanceof Element && !target.closest('button')) currentTarget.hidePopover();
};

export const TabFrame = (props: TabFrameProps) => {
  const menuId = createUniqueId();
  const [isOpen, setIsOpen] = createSignal(false);
  const changeOpen = ({ newState }: ToggleEvent): void => {
    setIsOpen(newState === 'open');
    if (newState === 'closed') props.onClose?.();
  };
  return (
    <div class={[styles['frame'], styles[props.look]]} data-part="friend-tab" style={{ 'anchor-name': `--${menuId}` }}>
      {props.header(menuId)}
      <div
        id={menuId}
        class={[styles['frame'], styles[props.look], styles['menu']]}
        data-part="friend-tab"
        style={{ 'position-anchor': `--${menuId}` }}
        popover="auto"
        role="presentation"
        onClick={closeBesideButtons}
        onToggle={changeOpen}
      >
        <Show when={isOpen()}>{props.header(menuId)}</Show>
        <LoadedPanel when={isOpen()}>{props.children(menuId)}</LoadedPanel>
      </div>
    </div>
  );
};
