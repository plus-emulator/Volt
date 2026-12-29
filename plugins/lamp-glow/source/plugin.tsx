import type { Plugin } from '@volt/plugin-api';
import { createEffect } from 'solid-js';
import { findLamps } from './find-lamps.ts';

export const plugin: Plugin = {
  activate: (hotel) => {
    const isShining = hotel.addSetting({ id: 'light', title: hotel.text('light'), isInitiallyOn: true });
    const settings = findLamps(hotel);
    createEffect(
      () => (isShining() ? settings() : undefined),
      (shownSettings) => shownSettings && hotel.lighting.showLamps(shownSettings),
    );
  },
};
