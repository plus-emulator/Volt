import { Portal } from '@solidjs/web';
import type { ReachedLevel } from '@volt/world';
import { createMemo } from 'solid-js';
import { dismiss } from '../dismissals.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { HotelPicture } from '../hotel-picture/hotel-picture.tsx';
import type { LinkControls } from '../link-controls.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import { LookButton } from '../look-button/look-button.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { LevelRewards } from './level-rewards.tsx';
import styles from './reached-level-window.module.css';

interface ReachedLevelWindowProps {
  readonly reached: ReachedLevel;
  readonly controls: HotelControls;
  readonly links: LinkControls;
}

const REACHED_RULES: WindowRules = { size: [430, 'auto'], place: 'center', margins: [40, 1, 10] };

export const ReachedLevelWindow = (props: ReachedLevelWindowProps) => {
  const { locateImage } = props.controls;
  const { loadDescriber } = props.controls.progress;
  loadPanelArt('progress');
  const text = useWindowTexts();
  const describer = createMemo(() => loadDescriber());
  const described = () => describer()(`talent.track.${props.reached.trackName}.level.${props.reached.level}`);
  const close = (): void => dismiss(props.reached);
  const showTrack = (): void => {
    close();
    props.links.follow(`talent/open/${props.reached.trackName}`);
  };
  return (
    <Portal>
      <Panel title={text('talent.track.common.levelup.caption')} frame="illumina" rules={REACHED_RULES} onClose={close}>
        <div class={styles['reached']}>
          <h2>{text('talent.track.common.levelup.title')}</h2>
          <p class={styles['message']}>{text(`talent.track.${props.reached.trackName}.levelup.message`)}</p>
          <div class={styles['level']}>
            <h3>{described().title}</h3>
            <p>{described().text}</p>
            <LevelRewards reached={props.reached} describe={describer()} locateImage={locateImage} />
          </div>
          <span class={styles['decoration']}>
            <HotelPicture url={locateImage(`talent/${props.reached.trackName}_levelup_${props.reached.level}.png`)} />
          </span>
          <LookButton look="etched" onPress={showTrack}>
            {text('talent.track.common.levelup.check')}
          </LookButton>
          <LinkButton onPress={close}>{text('alert.close.button')}</LinkButton>
        </div>
      </Panel>
    </Portal>
  );
};
