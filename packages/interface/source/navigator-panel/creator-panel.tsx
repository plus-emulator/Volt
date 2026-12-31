import type { NavigatorControls } from '../navigator-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { RoomCreator } from './room-creator.tsx';

const CREATOR_RULES: WindowRules = { size: [585, 367], place: 'center', margins: [25, 6, 7] };

export const CreatorPanel = (props: { readonly controls: NavigatorControls }) => {
  loadPanelArt('navigator');
  const readText = useWindowTexts();
  const { stopCreating } = props.controls.navigator;
  return (
    <Panel title={readText('navigator.createroom.title')} rules={CREATOR_RULES} onClose={stopCreating}>
      <RoomCreator controls={props.controls} onCancel={stopCreating} />
    </Panel>
  );
};
