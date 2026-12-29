import { createEffect, createSignal, type Element as SolidElement, untrack, useContext } from 'solid-js';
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
  readonly hasTitle?: boolean;
  readonly onHelp?: (() => void) | undefined;
  readonly onClose: () => void;
}

let highestLayer = 0;

const claimHighestLayer = (): number => {
  highestLayer += 1;
  return highestLayer;
};

export const Panel = (props: PanelProps) => {
  const shift = createShift();
  const [panel, setPanel] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });
  const [layer, setLayer] = createSignal(claimHighestLayer());
  const raise = (): void => {
    setLayer(claimHighestLayer());
  };
  const call = useContext(PanelCall);
  const openingCall = untrack(call);
  createEffect(call, (wanted, previous) => {
    if (wanted === undefined || wanted === previous || wanted === openingCall) return;
    raise();
    untrack(panel)?.focus({ preventScroll: true });
  });

  holdFocus(panel, () => props.onClose());

  return (
    <section
      ref={setPanel}
      class={styles['panel']}
      tabindex={-1}
      aria-label={props.title}
      data-see-through={props.isSeeThrough ? '' : undefined}
      data-art={props.art}
      data-titled={props.hasTitle ? '' : undefined}
      style={{
        ...shift.style(),
        'z-index': layer(),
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
