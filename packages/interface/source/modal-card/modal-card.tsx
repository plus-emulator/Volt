import { createSignal, type Element as SolidElement, onSettled, Show, untrack } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { createShift } from '../panel/create-shift.ts';
import frameStyles from '../panel/frame.module.css';
import { followFrame, type Frame } from '../panel/frames.ts';
import { claimHighestLayer, raiseLayer } from '../panel/layers.ts';
import { PanelHeader } from '../panel/panel-header.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { loadPanelArt } from '../panel-art.ts';
import styles from './modal-card.module.css';
import '../window-foundation.css';

interface ModalCardProps {
  readonly title: string;
  readonly text?: string | undefined;
  readonly look?: 'alert' | 'choice' | 'news' | 'purchase' | 'stop' | 'warning' | undefined;
  readonly hasPicture?: boolean;
  readonly frame?: Frame | undefined;
  readonly rules?: Pick<WindowRules, 'isKeptInside'>;
  readonly field?: (close: () => void) => SolidElement;
  readonly children: (close: () => void) => SolidElement;
  readonly isLocked?: boolean;
  readonly canPlayOn?: boolean | undefined;
  readonly onClose: () => void;
}

export const ModalCard = (props: ModalCardProps) => {
  const [card, setCard] = createSignal<HTMLDialogElement | undefined>(undefined, { ownedWrite: true });
  const shift = createShift(card, () => props.rules?.isKeptInside ?? false);
  const frame = followFrame(() => props.frame);
  loadPanelArt('alert');
  const close = (): void => card()?.close();
  const canPlayOn = untrack(() => props.canPlayOn ?? false);
  const [layer, setLayer] = createSignal(claimHighestLayer());
  onSettled(() => {
    if (!canPlayOn) card()?.showModal();
  });
  return (
    <dialog
      ref={setCard}
      open={canPlayOn}
      class={[frameStyles['frame'], styles['card']]}
      aria-label={props.title}
      data-part="modal-card"
      data-look={props.look}
      data-frame={frame()?.shape}
      data-locked={props.isLocked ? '' : undefined}
      style={{ ...frame()?.style, 'z-index': layer() }}
      onPointerDown={() => setLayer(raiseLayer)}
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return;
        if (props.isLocked) event.preventDefault();
        else if (canPlayOn) close();
      }}
      onCancel={(event) => {
        if (props.isLocked) event.preventDefault();
      }}
      onClose={() => props.onClose()}
    >
      <div class={styles['body']}>
        <Show when={props.look === 'alert' && props.hasPicture !== false}>
          <ArtIcon name="alert-frank" title="" />
        </Show>
        <Show when={props.text}>
          <p class={styles['text']}>{props.text}</p>
        </Show>
        {props.field?.(close)}
      </div>
      <div class={styles['commands']}>{props.children(close)}</div>
      <PanelHeader title={props.title} grip={shift} onClose={close} />
    </dialog>
  );
};
