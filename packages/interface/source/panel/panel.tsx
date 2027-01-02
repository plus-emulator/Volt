import { createSignal, type Element as SolidElement, Show } from 'solid-js';
import { isNarrowPage } from '../is-phone.ts';
import { createLayer } from './create-layer.ts';
import { createPlacement } from './create-placement.ts';
import { createSheetGrip } from './create-sheet-grip.ts';
import frameStyles from './frame.module.css';
import { followFrame, type Frame } from './frames.ts';
import { holdFocus } from './hold-focus.ts';
import { PanelGround } from './panel-ground.tsx';
import { PanelHeader } from './panel-header.tsx';
import { AT_REST, PanelOffset } from './panel-offset.ts';
import styles from './panel.module.css';
import phoneStyles from './phone-form.module.css';
import { ResizeCorner } from './resize-corner.tsx';
import { describeReach, type WindowRules } from './window-rules.ts';
import '../window-foundation.css';

interface PanelProps {
  readonly title: string;
  readonly subtitle?: string;
  readonly children: SolidElement;
  readonly isSeeThrough?: boolean;
  readonly art?: string;
  readonly frame?: Frame | undefined;
  readonly rules?: WindowRules | undefined;
  readonly phoneForm?: 'screen' | 'sheet' | undefined;
  readonly isModal?: boolean | undefined;
  readonly onHelp?: (() => void) | undefined;
  readonly onClose?: (() => void) | undefined;
}

const describeArt = (art: string | undefined) =>
  art && { '--panel-art': `var(--icon-${art})`, '--panel-art-close': `var(--icon-${art}-close)` };

export const Panel = (props: PanelProps) => {
  const [panel, setPanel] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });
  const canResize = () => props.rules?.resize !== undefined;
  const look = followFrame(() => props.frame, canResize);
  const { body, dragArea, shift, sizeGrip, style, titleGrip } = createPlacement(panel, () => props.rules);
  const sheetGrip = createSheetGrip(shift, () => props.onClose?.());
  const { layer, raise } = createLayer(panel);
  holdFocus(panel, () => props.onClose?.());

  return (
    <>
      <Show when={props.isModal}>
        <PanelGround layer={layer()} onClose={() => props.onClose?.()} />
      </Show>
      <section
        ref={setPanel}
        class={[frameStyles['frame'], styles['panel'], props.phoneForm && phoneStyles['form']]}
        tabindex={-1}
        aria-label={props.title}
        data-part="panel"
        data-see-through={props.isSeeThrough ? '' : undefined}
        data-art={props.art}
        data-phone={props.phoneForm}
        data-frame={look()?.shape}
        data-sized={describeReach(props.rules)}
        data-drag-area={dragArea()}
        style={{ ...style(), 'z-index': layer(), ...look()?.style, ...describeArt(props.art) }}
        onPointerDown={(event) => {
          raise();
          body.onPointerDown(event);
        }}
        onPointerMove={body.onPointerMove}
        onLostPointerCapture={body.onLostPointerCapture}
        onFocusIn={raise}
      >
        <PanelHeader
          title={props.title}
          subtitle={props.subtitle}
          grip={props.phoneForm === 'sheet' ? sheetGrip : titleGrip()}
          onHelp={props.onHelp}
          onClose={props.onClose}
        />
        <PanelOffset value={() => (isNarrowPage() ? AT_REST : shift.offset())}>{props.children}</PanelOffset>
        <Show when={canResize()}>
          <ResizeCorner grip={sizeGrip} />
        </Show>
      </section>
    </>
  );
};
