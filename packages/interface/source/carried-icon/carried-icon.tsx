import { createMemo, Loading, onCleanup, onSettled, Show } from 'solid-js';
import type { BuildingControls, FurnitureLook } from '../building-controls.ts';
import { hasOwnColors, TintedIcon } from '../tinted-icon/tinted-icon.tsx';
import styles from './carried-icon.module.css';

interface CarriedIconProps {
  readonly look: FurnitureLook;
  readonly building: BuildingControls;
}

export const CarriedIcon = (props: CarriedIconProps) => {
  let icon: HTMLElement | undefined;
  const describer = createMemo(() => props.building.loadDescriber());
  const follow = ({ clientX, clientY, pointerType }: PointerEvent): void => {
    if (!icon) return;
    icon.hidden = pointerType !== 'mouse' || props.building.hasSpotForCarried();
    icon.style.insetInlineStart = `${clientX}px`;
    icon.style.insetBlockStart = `${clientY}px`;
  };
  onSettled(() => {
    icon?.showPopover();
    document.addEventListener('pointermove', follow);
  });
  onCleanup(() => document.removeEventListener('pointermove', follow));
  return (
    <span
      ref={(element) => {
        icon = element;
      }}
      class={styles['icon']}
      popover="manual"
      hidden
    >
      <Loading>
        <Show
          when={hasOwnColors({ groupLook: undefined, ...props.look })}
          fallback={<img src={describer()(props.look).iconUrl} alt="" />}
        >
          <TintedIcon furniture={{ groupLook: undefined, ...props.look }} iconUrl={describer()(props.look).iconUrl} />
        </Show>
      </Loading>
    </span>
  );
};
