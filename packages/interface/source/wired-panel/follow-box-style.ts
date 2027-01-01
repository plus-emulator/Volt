import { createEffect, untrack } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { loadPanelArt } from '../panel-art.ts';
import type { WiredControls } from '../wired-controls.ts';
import { findWiredStyle, isHolidaySeason } from '../wired-styles.ts';

export const followBoxStyle = ({ commands, preferences }: WiredControls) => {
  const stored = followSource(preferences, (source) => source.wired.wiredStyle);
  const chosen = untrack(() => findWiredStyle(stored()));
  const style = chosen ?? 'midnight';
  loadPanelArt(`wired-box-${style}`);
  createEffect(stored, commands.close, { defer: true });
  return { style, isHoliday: chosen === undefined && isHolidaySeason(new Date()) };
};
