import type { PluginApi } from '@volt/plugin-api';
import type { BuildProfiles } from './build-profiles.ts';
import { askAdd, askRemove, askRename, type ProfileView } from './generated/messages.ts';

export const createProfileCommands = ({ notices, text }: PluginApi, { active, bar, run }: BuildProfiles) => {
  const findFreeName = (): string => {
    const names = new Set(bar().profiles.map(({ name }) => name.toLowerCase()));
    let number = names.size + 1;
    while (names.has(text('profile.next', { number }).toLowerCase())) number += 1;
    return text('profile.next', { number });
  };
  return {
    add: (): Promise<boolean> => run(askAdd({ name: findFreeName() })),
    rename: async (typedName: string): Promise<boolean> => {
      const profile = active();
      const name = typedName.trim();
      if (!profile || name === '' || name === profile.name) return true;
      return run(askRename({ profileId: profile.id, name }));
    },
    remove: async ({ id, name }: ProfileView): Promise<void> => {
      const isSure = await notices.confirm({ title: text('title'), text: text('delete.ask', { name }) });
      if (isSure) await run(askRemove({ profileId: id }));
    },
  };
};
