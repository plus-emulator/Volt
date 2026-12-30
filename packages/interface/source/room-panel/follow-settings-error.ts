import { createSignal, onCleanup } from 'solid-js';
import type { OwnershipControls } from '../ownership-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { IDLE_KICK_PROBLEM, type SettingsProblem, SLEEP_PROBLEM } from './find-settings-problem.ts';
import type { SettingsField } from './settings-page-props.ts';

export interface SettingsErrorSources {
  readonly controls: OwnershipControls;
  readonly roomId: number;
  readonly onError: (field: SettingsField) => void;
}

interface SettingsError {
  readonly field: SettingsField;
  readonly message: string;
}

const REFUSAL_PROBLEMS = { sleepTime: SLEEP_PROBLEM, idleKickTime: IDLE_KICK_PROBLEM } as const;
const REJECTION: SettingsError = { field: 'name', message: 'Update failed' };

export const followSettingsError = ({ controls, onError, roomId }: SettingsErrorSources) => {
  const text = useWindowTexts();
  const [error, setError] = createSignal<SettingsError | undefined>();
  const show = (shown: SettingsError | undefined): void => {
    setError(shown);
    if (shown) onError(shown.field);
  };
  const showProblem = (problem: SettingsProblem | undefined): void =>
    show(problem && { field: problem.field, message: text(problem.key) });
  onCleanup(
    controls.ownership.subscribe((change) => {
      if (change.kind !== 'refused' || change.roomId !== roomId) return;
      if (change.reason === 'rejected') show(REJECTION);
      else showProblem(REFUSAL_PROBLEMS[change.reason]);
    }),
  );
  const findError = (field: SettingsField): string | undefined => {
    const shown = error();
    return shown?.field === field ? shown.message : undefined;
  };
  return { findError, showProblem };
};
