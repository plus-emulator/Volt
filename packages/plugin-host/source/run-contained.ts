import { Errored, getOwner, type Owner, runWithOwner } from 'solid-js';
import type { PluginRun } from './plugin-run.ts';

const createBoundary = (run: PluginRun): Owner | null => {
  let owner: Owner | null = null;
  const rememberOwner = (): undefined => {
    owner = getOwner();
  };
  Errored({
    fallback: (error) => {
      run.crash('effect', error());
      return undefined;
    },
    get children() {
      return rememberOwner();
    },
  });
  return owner;
};

export const runContained = (run: PluginRun, work: () => void): void => {
  runWithOwner(createBoundary(run), work);
};
