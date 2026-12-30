import { createEffect, createMemo, createSignal, type Element as SolidElement, untrack, useContext } from 'solid-js';
import frameStyles from './frame.module.css';
import { followFrame, type Frame } from './frames.ts';
import { holdFocus } from './hold-focus.ts';
import { PanelCall } from './panel-call.ts';
import { createShift } from './create-shift.ts';
import styles from './panel.module.css';
import { PanelHeader } from './panel-header.tsx';

interface PanelProps {
  readonly title: string;
  readonly children: SolidElement;
  readonly isSeeThrough?: boolean;
  readonly art?: string;
  readonly frame?: Frame | undefined;
  readonly onHelp?: (() => void) | undefined;
  readonly onClose: () => void;
}

let highestLayer = 0;

const claimHighestLayer = (): number => {
  highestLayer += 1;
  return highestLayer;
};

export const Panel = (props: PanelProps) => {
  const look = followFrame(() => props.frame);
  const shift = createShift();
  const [panel, setPanel] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });
  const call = createMemo(useContext(PanelCall));
  const openingCall = untrack(call);
  const isCalledAgain = (wanted: unknown): boolean => wanted !== undefined && wanted !== openingCall;
  const [layer, setLayer] = createSignal<number>((shown) =>
    isCalledAgain(call()) || shown === undefined ? claimHighestLayer() : shown,
  );
  const raise = (): void => {
    if (layer() !== highestLayer) setLayer(claimHighestLayer());
  };
  createEffect(call, (wanted) => {
    const element = untrack(panel);
    if (isCalledAgain(wanted) && !element?.contains(document.activeElement)) element?.focus({ preventScroll: true });
  });

  holdFocus(panel, () => props.onClose());

  return (
    <section
      ref={setPanel}
      class={[frameStyles['frame'], styles['panel']]}
      tabindex={-1}
      aria-label={props.title}
      data-see-through={props.isSeeThrough ? '' : undefined}
      data-art={props.art}
      data-frame={look()?.shape}
      style={{
        ...shift.style(),
        'z-index': layer(),
        ...look()?.style,
        ...(props.art && {
          '--panel-art': `var(--icon-${props.art})`,
          '--panel-art-close': `var(--icon-${props.art}-close)`,
        }),
      }}
      onPointerDown={raise}
      onFocusIn={raise}
    >
      <PanelHeader title={props.title} onDrag={shift.drag} onHelp={props.onHelp} onClose={props.onClose} />
      {props.children}
    </section>
  );
};
