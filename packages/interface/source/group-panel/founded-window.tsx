import type { HotelControls } from '../hotel-controls.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { LookButton } from '../look-button/look-button.tsx';
import { StyledText } from '../styled-text/styled-text.tsx';
import styles from './founded-window.module.css';
import { useWindowTexts } from '../window-texts.tsx';

interface FoundedWindowProps {
  readonly controls: Pick<HotelControls, 'groups' | 'locateImage'>;
}

const FOUNDED_RULES: WindowRules = { size: [358, 381], place: 'center', margins: [33, 0, 3] };

export const FoundedWindow = (props: FoundedWindowProps) => {
  const readText = useWindowTexts();
  return (
    <Panel
      title={readText('group.created.title')}
      rules={FOUNDED_RULES}
      onClose={props.controls.groups.windows.closeFounded}
    >
      <div class={styles['founded']}>
        <p class={styles['words']}>
          <StyledText name="group.created.info" />
        </p>
        <img class={styles['picture']} src={props.controls.locateImage('guilds/group_welcome_info.png')} alt="" />
        <LookButton look="thick" onPress={props.controls.groups.windows.closeFounded}>
          {readText('group.created.ok')}
        </LookButton>
      </div>
    </Panel>
  );
};
