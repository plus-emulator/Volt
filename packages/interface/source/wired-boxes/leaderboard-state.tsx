import type { LeaderboardStack } from '@volt/world';
import { createEffect, Show } from 'solid-js';
import type { WiredField, WiredForm } from '../wired-panel/wired-form.ts';
import type { WiredTextKey } from '../window-text-keys/wired-text-keys.ts';
import styles from './leaderboard.module.css';
import { startColumns } from './leaderboard-columns.ts';

const TILE_X = 10;
const TILE_Y = 11;

const findWarning = (stack: LeaderboardStack | undefined): WiredTextKey | undefined => {
  if (!stack) return 'wiredfurni.params.variable_leaderboard.warning.missing_context';
  if (!stack.variables.some(({ isPermanent }) => isPermanent)) {
    return 'wiredfurni.params.variable_leaderboard.warning.no_persistent_user';
  }
  return stack.variableCount > stack.variables.length
    ? 'wiredfurni.params.variable_leaderboard.warning.too_many_choices'
    : undefined;
};

const start = (form: WiredForm): void => {
  const { x = 0, y = 0 } = form.box.suggestions.leaderboard ?? {};
  startColumns(form);
  form.writeNumber(TILE_X, x);
  form.writeNumber(TILE_Y, y);
};

export const leaderboardState: WiredField = (props) => {
  createEffect(
    () => props.form.settings().text === '',
    (isNew) => {
      if (isNew) start(props.form);
    },
  );
  return (
    <Show when={findWarning(props.form.box.suggestions.leaderboard)}>
      {(warning) => (
        <p class={styles['warning']} role="note">
          {props.form.text(warning())}
        </p>
      )}
    </Show>
  );
};
