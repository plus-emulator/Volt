import type { ScreenSetup } from '@volt/world';
import { createEffect, createMemo, Show } from 'solid-js';
import { Panel } from '../panel/panel.tsx';
import { PanelBody } from '../panel-body/panel-body.tsx';
import type { ScreenControls } from '../wired-room-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { describeProblem } from './describe-problem.ts';
import { ScreenSetupForm } from './screen-setup-form.tsx';

const TITLE_KEYS = {
  notification: 'wired.ui.configuration.title.0',
  warning: 'wired.ui.configuration.title.1',
  confirmation: 'wired.ui.configuration.title.2',
  keyboard: 'wired.ui.configuration.title.3',
  choices: 'wired.ui.configuration.title.5',
} as const;

interface ScreenSetupPanelProps {
  readonly setup: ScreenSetup;
  readonly controls: ScreenControls;
  readonly onClose: () => void;
}

export const ScreenSetupPanel = (props: ScreenSetupPanelProps) => {
  const readText = useWindowTexts();
  const furnitureId = createMemo(() => props.setup.furnitureId);
  const title = (): string => {
    const { screen } = props.setup;
    return screen ? readText(TITLE_KEYS[screen.content.kind]) : readText('generic.loading');
  };
  createEffect(furnitureId, (id) => props.controls.requestSetup(id));
  return (
    <Panel title={title()} onClose={props.onClose}>
      <PanelBody>
        <Show when={props.setup.screen} fallback={<p>{readText('generic.loading')}</p>}>
          {(screen) => <ScreenSetupForm screen={screen()} onSave={props.controls.save} onClose={props.onClose} />}
        </Show>
        <Show when={props.setup.problem !== 0}>
          <p role="alert">{describeProblem(readText, props.setup.problem)}</p>
        </Show>
      </PanelBody>
    </Panel>
  );
};
