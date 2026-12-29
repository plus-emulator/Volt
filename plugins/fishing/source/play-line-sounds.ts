import type { PluginApi } from '@volt/plugin-api';
import { createEffect } from 'solid-js';
import type { FishingLine, LineState } from './fishing-line.ts';

const SOUNDS_BY_PHASE: Readonly<Partial<Record<LineState['phase'], string>>> = {
  waiting: 'cast',
  biting: 'bite',
  fighting: 'strike',
  caught: 'catch',
};

const findSound = (state: LineState): string | undefined =>
  state.phase === 'missed' && state.reason === 'escaped' ? 'escape' : SOUNDS_BY_PHASE[state.phase];

export const playLineSounds = ({ sounds }: PluginApi, line: FishingLine): void =>
  createEffect(line.state, (state) => {
    const name = findSound(state);
    if (name) sounds.playFile(`sounds/${name}.wav`);
  });
