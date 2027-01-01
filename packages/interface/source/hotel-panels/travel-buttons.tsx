import type { RoomVisit } from '@volt/world';
import { Show } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { ProgressCount } from '../progress-count/progress-count.tsx';
import { ToolbarButton } from '../toolbar-button/toolbar-button.tsx';
import { HomeButton } from './home-button.tsx';
import { PanelButton } from './panel-button.tsx';
import type { ToolbarToggles } from '../panel-names.ts';

interface TravelButtonsProps extends ToolbarToggles {
  readonly controls: Pick<HotelControls, 'navigator' | 'progress'>;
  readonly visit: RoomVisit;
}

export const TravelButtons = (props: TravelButtonsProps) => (
  <>
    <HomeButton {...props} button={ToolbarButton} caption="tooltip" />
    <PanelButton name="navigator" iconAt={[0, 5]} titleKey="toolbar.icon.label.navigator" toggles={props} />
    <Show when={props.visit.phase === 'inside'}>
      <PanelButton name="progress" iconAt={[6, 1]} titleKey="toolbar.icon.label.progression" toggles={props}>
        <ProgressCount progress={props.controls.progress.progress} />
      </PanelButton>
    </Show>
  </>
);
