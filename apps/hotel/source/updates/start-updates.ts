import type { UpdateControls, UpdateNotice } from '@volt/interface';
import type { PluginUpdate } from '@volt/plugin-host';
import { createMemo, createRoot, createSignal } from 'solid-js';
import type { HotelParts } from '../hotel-files/hotel-parts.ts';
import { followRevision } from './follow-revision.ts';

export interface StartedUpdates {
  readonly controls: UpdateControls;
  readonly showUpdate: (pluginId: string, update: PluginUpdate | undefined) => void;
}

interface OpenNotice extends UpdateNotice {
  readonly keys: readonly string[];
}

const nameUpdate = ({ id, newFiles, version }: PluginUpdate): string => `${newFiles} ${id} ${version}`;

const createNotice = (keys: readonly string[], updates: readonly PluginUpdate[], isReady: boolean): OpenNotice => ({
  keys: [...keys, ...updates.map(nameUpdate)],
  isReady,
  pluginNames: updates.map(({ name }) => name),
});

const openWholePage = (address: string): void => {
  if (!window.open(address, '_top')) location.assign(address);
};

export const startUpdates = ({ launchUrl, revision }: HotelParts): StartedUpdates => {
  const [newRevision, setNewRevision] = createSignal<number>();
  const [updates, setUpdates] = createSignal<ReadonlyMap<string, PluginUpdate>>(new Map());
  const [closedKeys, setClosedKeys] = createSignal<ReadonlySet<string>>(new Set());
  const findNotice = (): OpenNotice | undefined => {
    const openUpdates = [...updates().values()].filter((update) => !closedKeys().has(nameUpdate(update)));
    const readyUpdates = openUpdates.filter(({ newFiles }) => newFiles === 'ready');
    const revisionKeys = [`revision ${newRevision()}`].filter((key) => newRevision() && !closedKeys().has(key));
    if (revisionKeys.length + readyUpdates.length > 0) return createNotice(revisionKeys, readyUpdates, true);
    const comingUpdates = openUpdates.filter(({ newFiles }) => newFiles === 'coming');
    return comingUpdates.length > 0 ? createNotice([], comingUpdates, false) : undefined;
  };
  const notice = createRoot(() => createMemo(findNotice));
  if (revision !== undefined) followRevision(revision, setNewRevision);
  return {
    controls: {
      notice,
      onClose: () => {
        const keys = notice()?.keys ?? [];
        setClosedKeys((closed) => new Set([...closed, ...keys]));
      },
      onReload: launchUrl === undefined ? undefined : () => openWholePage(launchUrl),
    },
    showUpdate: (pluginId, update) => {
      setUpdates((known) => {
        const changed = new Map(known);
        if (update) changed.set(pluginId, update);
        else changed.delete(pluginId);
        return changed;
      });
    },
  };
};
