import { createSignal } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { createLayer } from '../panel/create-layer.ts';
import { createShift } from '../panel/create-shift.ts';
import { followPointer } from '../panel/follow-pointer.ts';
import { holdFocus } from '../panel/hold-focus.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './effect-chooser.module.css';
import { EffectRows, type EffectRowsProps } from './effect-rows.tsx';

interface EffectChooserProps extends EffectRowsProps {
  readonly onClose: () => void;
}

export const EffectChooser = (props: EffectChooserProps) => {
  const readText = useWindowTexts();
  const [frame, setFrame] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });
  const { layer, raise } = createLayer(frame);
  const shift = createShift(frame, () => true);
  const pointer = followPointer(() => shift);
  holdFocus(frame, () => props.onClose());
  return (
    <section
      ref={setFrame}
      class={styles['chooser']}
      data-part="small-panel"
      tabindex={-1}
      aria-label={readText('widget.memenu.effects')}
      style={{ 'z-index': layer() }}
      onPointerDown={raise}
      onFocusIn={raise}
    >
      <header
        class={styles['header']}
        onPointerDown={pointer.onPointerDown}
        onPointerMove={pointer.onPointerMove}
        onLostPointerCapture={pointer.onLostPointerCapture}
      >
        <h2 class={styles['title']}>{readText('widget.memenu.effects')}</h2>
      </header>
      <button
        class={styles['close']}
        data-part="close"
        type="button"
        aria-label={readText('generic.close')}
        onClick={() => props.onClose()}
      >
        <ArtIcon name="close" title="×" />
      </button>
      <div class={styles['list']}>
        <EffectRows controls={props.controls} player={props.player} room={props.room} />
      </div>
    </section>
  );
};
