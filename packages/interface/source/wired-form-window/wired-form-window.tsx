import type { Element as SolidElement } from 'solid-js';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { Place } from '../panel/window-rules.ts';
import scrollStyles from '../plain-scrollbar/plain-scrollbar.module.css';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './wired-form-window.module.css';

interface WiredFormWindowProps {
  readonly title: string;
  readonly width: number;
  readonly place?: Place;
  readonly saveTitle?: string;
  readonly canSave: boolean;
  readonly children: SolidElement;
  readonly onSave: () => void;
  readonly onClose: () => void;
}

export const WiredFormWindow = (props: WiredFormWindowProps) => {
  loadPanelArt('wired', 'plain-scrollbar');
  const readText = useWindowTexts();
  return (
    <Panel
      title={props.title}
      rules={{ size: [props.width, 'auto'], place: props.place ?? 'center', margins: [33, 0, 0] }}
      onClose={props.onClose}
    >
      <div class={styles['form']}>
        <fieldset class={[styles['sections'], scrollStyles['plain']]} disabled={!props.canSave}>
          {props.children}
        </fieldset>
        <footer class={styles['footer']}>
          <PushButton isDisabled={!props.canSave} onPress={() => props.onSave()}>
            {props.saveTitle ?? readText('wiredfurni.ready')}
          </PushButton>
          <PushButton onPress={() => props.onClose()}>{readText('cancel')}</PushButton>
        </footer>
      </div>
    </Panel>
  );
};
