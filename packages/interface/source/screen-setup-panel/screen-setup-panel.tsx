import type { ScreenSetup } from '@volt/world';
import { createEffect, createMemo, Show } from 'solid-js';
import { PlainAlert } from '../plain-alert/plain-alert.tsx';
import type { ScreenControls } from '../wired-room-controls.ts';
import { WIRED_SCREEN_TEXT_KEYS } from '../window-text-keys/wired-screen-text-keys.ts';
import { type TextReader, useWindowTexts } from '../window-texts.tsx';
import { ScreenSetupForm } from './screen-setup-form.tsx';

interface ScreenSetupPanelProps {
  readonly setup: ScreenSetup;
  readonly controls: ScreenControls;
  readonly onForgetProblem: () => void;
  readonly onClose: () => void;
}

const describeProblem = (readText: TextReader, problem: number): string => {
  const problemKey = WIRED_SCREEN_TEXT_KEYS.find((key) => key === `wired.ui.error.${problem}`);
  return problemKey ? readText(problemKey) : 'The hotel refused these settings.';
};

export const ScreenSetupPanel = (props: ScreenSetupPanelProps) => {
  const readText = useWindowTexts();
  const furnitureId = createMemo(() => props.setup.furnitureId);
  createEffect(furnitureId, (id) => props.controls.requestSetup(id));
  return (
    <>
      <Show when={props.setup.screen}>
        {(screen) => <ScreenSetupForm screen={screen()} onSave={props.controls.save} onClose={props.onClose} />}
      </Show>
      <Show when={props.setup.problem !== 0}>
        <PlainAlert
          title={readText('wiredfurni.error.title')}
          text={describeProblem(readText, props.setup.problem)}
          onClose={props.onForgetProblem}
        />
      </Show>
    </>
  );
};
