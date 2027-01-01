import { Portal } from '@solidjs/web';
import { For } from 'solid-js';
import scrollStyles from '../flat-scrollbar/flat-scrollbar.module.css';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { VirtualList } from '../virtual-list/virtual-list.tsx';
import look from '../wired-panel/box-look.module.css';
import palettes from '../wired-panel/box-palettes.module.css';
import type { TraxPack } from '../wired-controls.ts';
import { findBoxFrame, type WiredStyle } from '../wired-styles.ts';
import { useWiredTexts } from '../wired-texts.tsx';
import { PackPicture } from './pack-picture.tsx';
import styles from './trax-field.module.css';
import { TRAX_PACKS } from './trax-packs.ts';

const PICKER_RULES: WindowRules = { size: [360, 'auto'], place: 'center', isKeptInside: true };
const PACKS_PER_ROW = 3;
const LIKELY_ROW_HEIGHT = 93;
const PACK_ROWS = Array.from({ length: Math.ceil(TRAX_PACKS.length / PACKS_PER_ROW) }, (_row, position) =>
  TRAX_PACKS.slice(position * PACKS_PER_ROW, (position + 1) * PACKS_PER_ROW),
);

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
        rules={PICKER_RULES}
        onClose={props.onClose}
      >
        <div class={[look['box'], palettes['palettes'], styles['picker']]} data-wired-style={props.wiredStyle}>
          <div class={[styles['packs'], scrollStyles['flat']]}>
            <VirtualList
              count={PACK_ROWS.length}
              firstPosition={0}
              likelyRowHeight={LIKELY_ROW_HEIGHT}
              isLastRowOwn={false}
            >
              {(position) => (
                <div class={[styles['packRow'], position > 0 && styles['spaced']]}>
                  <For each={PACK_ROWS[position]}>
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
              )}
            </VirtualList>
          </div>
        </div>
      </Panel>
    </Portal>
  );
};
