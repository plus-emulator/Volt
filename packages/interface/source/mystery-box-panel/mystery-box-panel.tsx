import type { ContentsControls } from '../contents-controls.ts';
import { ButtonRow } from '../button-row/button-row.tsx';
import { LookButton } from '../look-button/look-button.tsx';
import { Panel } from '../panel/panel.tsx';
import { PanelBody } from '../panel-body/panel-body.tsx';

export const MysteryBoxPanel = (props: { readonly controls: ContentsControls }) => (
  <Panel title="Mystery box" frame="illumina" rules={{ dragArea: 'none' }} onClose={props.controls.releaseMysteryBox}>
    <PanelBody>
      <p>
        A mystery box opens when its owner and a player with a key of the same colour both use it. Waiting for the other
        player…
      </p>
      <ButtonRow>
        <LookButton look="etched" onPress={props.controls.releaseMysteryBox}>
          Stop waiting
        </LookButton>
      </ButtonRow>
    </PanelBody>
  </Panel>
);
