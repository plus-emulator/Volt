import { createSignal } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { BannerChoice, BannerHeader } from '../banner-window/banner-window.tsx';
import type { FurniturePanelProps } from '../furniture-panel-props.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { LongTextField } from '../text-field/long-text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './mystery-trophy-panel.module.css';

const TROPHY_RULES: WindowRules = { place: 'center', isKeptInside: true };
const TROPHY_PATH = 'client_static/alert_mystTrophy.png';
const LONGEST_TEXT = 300;

export const MysteryTrophyPanel = (props: FurniturePanelProps<'contents' | 'locateImage'>) => {
  const readText = useWindowTexts();
  const [text, setText] = createSignal('');
  const open = (): void => {
    props.controls.contents.commands.openMysteryTrophy(props.furnitureId, text().trim());
    props.onClose();
  };
  return (
    <Panel title={readText('mysterytrophy.name.title')} frame="light" rules={TROPHY_RULES} onClose={props.onClose}>
      <div class={styles['trophy']}>
        <BannerHeader
          picture={<img src={props.controls.locateImage(TROPHY_PATH)} alt="" />}
          title={readText('mysterytrophy.header.title')}
          text={readText('mysterytrophy.header.description')}
        />
        <div class={styles['engraving']}>
          <LongTextField
            label={readText('mysterytrophy.name.title')}
            text={text()}
            longestText={LONGEST_TEXT}
            onInput={setText}
          />
          <ArtIcon name="name-pen" title="" />
        </div>
        <BannerChoice consent={readText('generic.ok')} onCancel={props.onClose} onConsent={open} />
      </div>
    </Panel>
  );
};
