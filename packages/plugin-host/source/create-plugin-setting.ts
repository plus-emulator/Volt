import type { Contributions } from '@volt/interface';
import { isTrueOrFalse, type PluginSetting } from '@volt/plugin-api';
import { type Accessor, createSignal } from 'solid-js';
import type { PluginRun } from './plugin-run.ts';
import { createPluginStorage } from './plugin-storage.ts';

export const createPluginSetting = (
  run: PluginRun,
  settings: Contributions['settings'],
  { id, isInitiallyOn, ...setting }: PluginSetting,
): Accessor<boolean> => {
  const storage = createPluginStorage(run.id);
  const [isOn, setIsOn] = createSignal(storage.read(id, isTrueOrFalse) ?? isInitiallyOn, { ownedWrite: true });
  const onChange = (isChosen: boolean): void => {
    setIsOn(isChosen);
    storage.write(id, isChosen);
  };
  run.keep(settings.add({ ...setting, id: `${run.id}.${id}`, isOn, onChange }));
  return isOn;
};
