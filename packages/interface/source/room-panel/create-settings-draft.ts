import type { RoomSettings } from '@volt/world';
import { createSignal, onCleanup, onSettled } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import { findSettingsProblem, findTimeProblem } from './find-settings-problem.ts';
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
  const { commands, ownership } = sources.controls;
  const { findError, showProblem } = followSettingsError(sources);
  const settings = followSource(ownership, (source) => source.findSettings(sources.roomId));
  const isClubMember = followSource(sources.navigation.player, (player) => player.isClubMember);
  const [draft, setDraft] = createSignal<SettingsDraft | undefined>(() => {
    const loaded = settings();
    return loaded && openDraft(loaded);
  });
  let unsavedDraft: SettingsDraft | undefined;

  const send = (next: SettingsDraft): void => commands.saveSettings({ ...next, tags: next.tags.map(readTag) });
  const save = (next: SettingsDraft): void => {
    unsavedDraft = undefined;
    const problem = findSettingsProblem(next, isClubMember());
    showProblem(problem);
    if (!problem) send(next);
  };

  onSettled(() => commands.openSettings(sources.roomId));
  onCleanup(() => {
    if (unsavedDraft && !findSettingsProblem(unsavedDraft, isClubMember())) send(unsavedDraft);
  });

  const change = (shown: SettingsDraft, part: Partial<SettingsDraft>): SettingsDraft => {
    const next = { ...(draft() ?? shown), ...part };
    setDraft(next);
    return next;
  };

  const describePage = (shown: SettingsDraft): SettingsPageProps => ({
    draft: shown,
    findError,
    isClubMember: isClubMember(),
    onType: (part) => {
      unsavedDraft = { ...(unsavedDraft ?? draft() ?? shown), ...part };
      setDraft(unsavedDraft);
    },
    onLeave: () => {
      if (unsavedDraft) save(unsavedDraft);
    },
    onChange: (part) => save(change(shown, part)),
    onSwitch: (part) => {
      const next = change(shown, part);
      if (!findTimeProblem(next)) save(next);
    },
  });
  return { draft, describePage };
};
