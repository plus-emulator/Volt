import type { RoomSettings } from '@volt/world';
import { createSignal, onSettled } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import { findSettingsProblem } from './find-settings-problem.ts';
import { followSettingsError, type SettingsErrorSources } from './follow-settings-error.ts';
import type { SettingsDraft, SettingsPageProps } from './settings-page-props.ts';

interface SettingsSources extends SettingsErrorSources {
  readonly navigation: NavigatorControls;
}

const markTag = (tag: string): string => `#${tag}`;
const readTag = (tag: string): string => tag.replace(/^#/, '').replaceAll(',', '');

const openDraft = (settings: RoomSettings): SettingsDraft => ({
  ...settings,
  tags: settings.tags.map(markTag),
  password: '',
  passwordAgain: '',
});

export const createSettingsDraft = (sources: SettingsSources) => {
  const { openSettings, ownership, saveSettings } = sources.controls;
  const { findError, showProblem } = followSettingsError(sources);
  const settings = followSource(ownership, (source) => source.findSettings(sources.roomId));
  const isClubMember = followSource(sources.navigation.player, (player) => player.isClubMember);
  const [draft, setDraft] = createSignal<SettingsDraft | undefined>(() => {
    const loaded = settings();
    return loaded && openDraft(loaded);
  });
  let hasUnsavedText = false;

  const save = (next: SettingsDraft): void => {
    hasUnsavedText = false;
    const problem = findSettingsProblem(next, isClubMember());
    showProblem(problem);
    if (!problem) saveSettings({ ...next, tags: next.tags.map(readTag) });
  };

  onSettled(() => openSettings(sources.roomId));

  const describePage = (shown: SettingsDraft): SettingsPageProps => ({
    draft: shown,
    findError,
    isClubMember: isClubMember(),
    onType: (part) => {
      hasUnsavedText = true;
      setDraft((previous) => previous && { ...previous, ...part });
    },
    onLeave: () => {
      const typed = draft();
      if (typed && hasUnsavedText) save(typed);
    },
    onChange: (part) => {
      const next = { ...(draft() ?? shown), ...part };
      setDraft(next);
      save(next);
    },
  });
  return { draft, describePage };
};
