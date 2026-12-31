import { Portal } from '@solidjs/web';
import { For } from 'solid-js';
import scrollStyles from '../flat-scrollbar/flat-scrollbar.module.css';
import { Panel } from '../panel/panel.tsx';
import look from '../wired-panel/box-look.module.css';
import palettes from '../wired-panel/box-palettes.module.css';
import type { TraxPack } from '../wired-controls.ts';
import { findBoxFrame, type WiredStyle } from '../wired-styles.ts';
import { useWiredTexts } from '../wired-texts.tsx';
import { PackPicture } from './pack-picture.tsx';
import styles from './trax-field.module.css';
import { TRAX_PACKS } from './trax-packs.ts';

interface PackPickerProps {
  readonly describePack: (pack: number) => TraxPack;
  readonly wiredStyle: WiredStyle;
  readonly onChoose: (pack: number) => void;
  readonly onClose: () => void;
}

export const PackPicker = (props: PackPickerProps) => {
  const text = useWiredTexts();
  return (
    <Portal>
      <Panel
        title={text('wiredfurni.params.trax_sound.picker_title')}
        frame={findBoxFrame(props.wiredStyle)}
        rules={{ size: [360, 'auto'], place: 'center', isKeptInside: true }}
        onClose={props.onClose}
      >
        <div class={[look['box'], palettes['palettes'], styles['picker']]} data-wired-style={props.wiredStyle}>
          <div class={[styles['packs'], scrollStyles['flat']]}>
            <For each={TRAX_PACKS}>
              {(pack) => (
                <button
                  class={styles['pack']}
                  type="button"
                  title={props.describePack(pack).title}
                  onClick={() => {
                    props.onChoose(pack);
                    props.onClose();
                  }}
                >
                  <PackPicture iconUrl={props.describePack(pack).iconUrl} />
                  {props.describePack(pack).title}
                </button>
              )}
            </For>
          </div>
        </div>
      </Panel>
    </Portal>
  );
};
