import type { Contributions } from '@volt/interface';
import type { PanelHandle, PluginPanel } from '@volt/plugin-api';
import { createSignal } from 'solid-js';
import type { PluginRun } from './plugin-run.ts';
import { protectPanel } from './protected-part.tsx';

export const createPluginPanel = (
  run: PluginRun,
  panels: Contributions['panels'],
  { component, id, title, ...panel }: PluginPanel,
): PanelHandle => {
  const [isOpen, setIsOpen] = createSignal(false, { ownedWrite: true });
  const close = (): void => {
    setIsOpen(false);
  };
  run.keep(
    panels.add({
      ...panel,
      id: `${run.id}.${id}`,
      title: typeof title === 'string' ? () => title : run.protectReading(title, ''),
      isOpen,
      component: protectPanel(run, component),
      onClose: close,
    }),
  );
  return { isOpen, open: () => setIsOpen(true), close };
};
