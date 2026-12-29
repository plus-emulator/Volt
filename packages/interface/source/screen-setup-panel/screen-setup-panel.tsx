import type { ScreenSetup } from '@volt/world';
import { createEffect, createMemo, Show } from 'solid-js';
import { Panel } from '../panel/panel.tsx';
import { PanelBody } from '../panel-body/panel-body.tsx';
import type { ScreenControls } from '../wired-room-controls.ts';
import { describeProblem } from './describe-problem.ts';
import { ScreenSetupForm } from './screen-setup-form.tsx';

interface ScreenSetupPanelProps {
  readonly setup: ScreenSetup;
  readonly controls: ScreenControls;
  readonly onClose: () => void;
}

export const ScreenSetupPanel = (props: ScreenSetupPanelProps) => {
  const furnitureId = createMemo(() => props.setup.furnitureId);
  createEffect(furnitureId, (id) => props.controls.requestSetup(id));
  return (
    <Panel title="Wired window" onClose={props.onClose}>
      <PanelBody>
        <Show when={props.setup.screen} fallback={<p>Loading…</p>}>
          {(screen) => <ScreenSetupForm screen={screen()} onSave={props.controls.save} onClose={props.onClose} />}
        </Show>
        <Show when={props.setup.problem !== 0}>
          <p role="alert">{describeProblem(props.setup.problem)}</p>
        </Show>
      </PanelBody>
    </Panel>
  );
};
