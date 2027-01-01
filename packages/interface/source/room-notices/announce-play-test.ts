import type { Announcements, Preferences } from '@volt/world';
import { onCleanup } from 'solid-js';

export const announcePlayTest = (announcements: Announcements, preferences: Preferences): void => {
  let { isWiredPlayTest } = preferences.wired;
  if (isWiredPlayTest) announcements.add({ kind: 'wired', news: 'playTestActive' });
  onCleanup(
    preferences.subscribe(() => {
      if (isWiredPlayTest === preferences.wired.isWiredPlayTest) return;
      ({ isWiredPlayTest } = preferences.wired);
      announcements.add({ kind: 'wired', news: isWiredPlayTest ? 'playTestStarted' : 'playTestEnded' });
    }),
  );
};
