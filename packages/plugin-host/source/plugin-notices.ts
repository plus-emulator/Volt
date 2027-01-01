import type { ContributionList, Question } from '@volt/interface';
import type { PluginNotices } from '@volt/plugin-api';
import type { Announcements } from '@volt/world';
import type { PluginRun } from './plugin-run.ts';

interface NoticeSources {
  readonly announcements: Pick<Announcements, 'add'>;
  readonly questions: ContributionList<Question>;
}

type AskedQuestion = Omit<Question, 'id' | 'onAnswer'>;

const CLOSE = { key: 'generic.close' } as const;
const CANCEL = { key: 'generic.cancel' } as const;
const OK = { key: 'generic.ok' } as const;
const SAVE = { key: 'save' } as const;

export const createPluginNotices = (run: PluginRun, { announcements, questions }: NoticeSources): PluginNotices => {
  const ask = (question: AskedQuestion): Promise<string | undefined> => {
    const { promise, resolve } = Promise.withResolvers<string | undefined>();
    const remove = run.keep(
      questions.add({
        ...question,
        id: run.id,
        onAnswer: (answer) => {
          remove();
          resolve(answer);
        },
      }),
    );
    return promise;
  };

  return {
    show: (text, imageUrl, onPress) => {
      if (run.isStopped) return;
      announcements.add({ kind: 'notice', text, imageUrl, onPress: onPress && run.protect(onPress) });
    },
    alert: async ({ text, title }) => {
      await ask({ title, text, acceptTitle: CLOSE, declineTitle: undefined, field: undefined });
    },
    confirm: async ({ acceptTitle = OK, declineTitle = CANCEL, isDangerous, text, title }) => {
      const frame = isDangerous ? 'red' : undefined;
      return (await ask({ title, text, acceptTitle, declineTitle, field: undefined, frame })) !== undefined;
    },
    askNumber: async ({ acceptTitle = OK, declineTitle = CANCEL, highest, text, title }) => {
      const longestText = String(highest).length;
      const field = { type: 'number', text: '1', longestText } as const;
      const answer = await ask({ title, text, acceptTitle, declineTitle, field });
      return answer === undefined ? undefined : Math.min(highest, Math.max(1, Math.trunc(Number(answer))));
    },
    askText: ({ acceptTitle = SAVE, declineTitle = CANCEL, longestText, startText = '', text, title }) =>
      ask({ title, text, acceptTitle, declineTitle, field: { type: 'text', text: startText, longestText } }),
  };
};
