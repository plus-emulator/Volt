import type { HotelControls } from '../hotel-controls.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './completed-resolution.module.css';

interface CompletedResolutionProps {
  readonly badgeCode: string;
  readonly controls: Pick<HotelControls, 'badges' | 'campaigns'>;
}

const COMPLETED_RULES: WindowRules = { size: [340, 'auto'], place: 'center', margins: [44, 20, 12] };

export const CompletedResolution = (props: CompletedResolutionProps) => {
  loadPanelArt('resolutions');
  const readText = useWindowTexts();
  const close = props.controls.campaigns.resolutionCommands.closeCompleted;
  return (
    <Panel title={readText('resolution.completed.title')} rules={COMPLETED_RULES} onClose={close}>
      <div class={styles['page']}>
        <strong class={styles['header']}>{readText('resolution.completed.header')}</strong>
        <p class={styles['text']}>{readText('resolution.completed.description')}</p>
        <span class={styles['badge']}>
          <img src={props.controls.badges.locateBadge(props.badgeCode)} alt="" decoding="async" />
        </span>
        <LinkButton onPress={close}>{readText('resolution.completed.close')}</LinkButton>
      </div>
    </Panel>
  );
};
