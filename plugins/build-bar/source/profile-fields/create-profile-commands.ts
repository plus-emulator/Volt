import type { PluginApi } from '@volt/plugin-api';
import type { BuildProfiles } from '../build-profiles.ts';
import { askAdd, askRemove, askRename } from '../generated/messages.ts';

export const createProfileCommands = ({ notices, text }: PluginApi, { active, bar, run }: BuildProfiles) => {
  const askName = (title: string, startText: string): Promise<string | undefined> =>
    notices.askText({ title: text(title), text: text('profile.name'), startText, longestText: bar().longestName });

  return {
    add: async (): Promise<void> => {
      const name = await askName('add', text('profile.next', { number: bar().profiles.length + 1 }));
      if (name !== undefined) await run(askAdd({ name }));
    },
    rename: async (): Promise<void> => {
      const profile = active();
      const name = profile && (await askName('rename', profile.name));
      if (profile && name !== undefined) await run(askRename({ profileId: profile.id, name }));
    },
    remove: async (): Promise<void> => {
      const profile = active();
      if (!profile) return;
      const isSure = await notices.confirm({
        title: text('delete'),
        text: text('delete.ask', { name: profile.name }),
        acceptTitle: text('delete'),
      });
      if (isSure) await run(askRemove({ profileId: profile.id }));
    },
  };
};
