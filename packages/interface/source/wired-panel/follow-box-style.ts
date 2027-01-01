import { createEffect, untrack } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { findWiredStyle, isHolidaySeason } from '../wired-styles.ts';

export const followBoxStyle = ({
  preferences: { preferences },
  wired: { commands },
}: Pick<HotelControls, 'preferences' | 'wired'>) => {
  const stored = followSource(preferences, (source) => source.wired.wiredStyle);
  const chosen = untrack(() => findWiredStyle(stored()));
  const style = chosen ?? 'midnight';
  loadPanelArt(`wired-box-${style}`);
  createEffect(stored, commands.close, { defer: true });
  return { style, isHoliday: chosen === undefined && isHolidaySeason(new Date()) };
};
