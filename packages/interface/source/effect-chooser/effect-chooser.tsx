import { findPlayerAvatar, type Player, type Room } from '@volt/world';
import { createMemo, createSignal, For } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { EffectControls } from '../effect-controls.ts';
import { followSource } from '../follow-source.ts';
import { createLayer } from '../panel/create-layer.ts';
import { createShift } from '../panel/create-shift.ts';
import { followPointer } from '../panel/follow-pointer.ts';
import { holdFocus } from '../panel/hold-focus.ts';
import { loadPanelArt } from '../panel-art.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './effect-chooser.module.css';
import { EffectRow } from './effect-row.tsx';

interface EffectChooserProps {
  readonly controls: EffectControls;
  readonly player: Player;
  readonly room: Room;
  readonly onClose: () => void;
}

export const EffectChooser = (props: EffectChooserProps) => {
  const readText = useWindowTexts();
  const { commands, effects, loadTitles, locateIcon } = props.controls;
  loadPanelArt('effects');
  const [frame, setFrame] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });
  const { layer, raise } = createLayer(frame);
  const shift = createShift(frame, () => true);
  holdFocus(frame, () => props.onClose());
  const owned = followSource(effects, (source) => source.ownedById);
  const wornId = followSource(
    props.room,
    ({ avatars }) => findPlayerAvatar(avatars, props.player.details?.id ?? 0)?.effectNumber,
  );
  const titles = createMemo(loadTitles);
  return (
    <section
      ref={setFrame}
      class={styles['chooser']}
      tabindex={-1}
      aria-label={readText('widget.memenu.effects')}
      style={{ 'z-index': layer() }}
      onPointerDown={raise}
      onFocusIn={raise}
    >
      <header class={styles['header']} {...followPointer(() => shift)}>
        <h2 class={styles['title']}>{readText('widget.memenu.effects')}</h2>
      </header>
      <button class={styles['close']} type="button" aria-label="Close" onClick={() => props.onClose()}>
        <ArtIcon name="close" title="×" />
      </button>
      <div class={styles['effects']}>
        <For
          each={[...owned().values()]}
          keyed={({ id }) => id}
          fallback={<p class={styles['notice']}>{readText('widget.memenu.effects.info')}</p>}
        >
          {(effect) => (
            <EffectRow
              effect={effect()}
              title={titles().get(`fx_${effect().id}`) ?? `Effect ${effect().id}`}
              iconUrl={locateIcon(effect().id)}
              isWorn={effect().id === wornId()}
              commands={commands}
            />
          )}
        </For>
      </div>
    </section>
  );
};
