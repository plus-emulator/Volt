import { readBackdrop } from '@volt/world';
import { createSignal } from 'solid-js';
import { followFurniture } from '../follow-furniture.ts';
import type { FurniturePanelProps } from '../furniture-panel-props.ts';
import { LookButton } from '../look-button/look-button.tsx';
import { Panel } from '../panel/panel.tsx';
import { readHexColor } from '../read-hex-color.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './backdrop-panel.module.css';
import { type ToneDraft, ToneFields } from './tone-fields.tsx';

const isComplete = ({ typedColor }: ToneDraft): boolean =>
  typedColor === undefined || readHexColor(typedColor) !== undefined;

export const BackdropPanel = (props: FurniturePanelProps<'contents' | 'room'>) => {
  const { settings, switchFurniture } = props.controls.contents;
  const furniture = followFurniture(props);
  const text = useWindowTexts();
  const [draft, setDraft] = createSignal<ToneDraft>(() => ({ tone: readBackdrop(furniture()).tone }));
  return (
    <Panel
      title={text('widget.backgroundcolor.title')}
      frame="light"
      rules={{ place: 'center' }}
      onClose={props.onClose}
    >
      <div class={styles['backdrop']}>
        <ToneFields draft={draft()} onChange={setDraft} />
        <div class={styles['buttons']}>
          <LookButton
            look="plain"
            isDisabled={!isComplete(draft())}
            onPress={() => settings.changeBackdrop(props.furnitureId, draft().tone)}
          >
            {text('widget.backgroundcolor.button.apply')}
          </LookButton>
          <LookButton look="plain" onPress={() => switchFurniture(props.furnitureId)}>
            {text('widget.backgroundcolor.button.on')}
          </LookButton>
        </div>
      </div>
    </Panel>
  );
};
