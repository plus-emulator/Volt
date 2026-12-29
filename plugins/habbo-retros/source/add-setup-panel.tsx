import type { PanelHandle, PluginApi } from '@volt/plugin-api';
import { lazy } from 'solid-js';

const SetupPanel = lazy(() => import('./setup-panel/setup-panel.tsx'), { export: 'SetupPanel' });

export const addSetupPanel = (
  hotel: PluginApi,
  hasTaken: (token: string) => boolean,
  onPreview: () => void,
): PanelHandle =>
  hotel.addPanel({
    id: 'setup',
    title: hotel.text('setup.title'),
    component: () => <SetupPanel hotel={hotel} hasTaken={hasTaken} onPreview={onPreview} />,
  });
