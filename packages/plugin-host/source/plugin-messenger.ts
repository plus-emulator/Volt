import type { Guard, PluginMessenger } from '@volt/plugin-api';
import type { PluginMessage } from '@volt/world';
import type { ServerPartConnection } from './server-part-connection.ts';
import type { PluginRun } from './plugin-run.ts';

const ANSWER_MILLISECONDS = 5000;

const readContent = <Content>(message: PluginMessage, isContent: Guard<Content>): Content => {
  const content: unknown = JSON.parse(message.content);
  if (!isContent(content)) throw new TypeError(`${message.name} has an unexpected shape`);
  return content;
};

const checkName = (pluginId: string, name: string): void => {
  if (typeof name !== 'string' || !name.startsWith(`${pluginId}.`)) {
    throw new Error(`The plugin ${pluginId} may not send ${name}`);
  }
};

export const createPluginMessenger = (run: PluginRun, connection: ServerPartConnection): PluginMessenger => {
  const send = run.allowUntilEnd((name: string, content: object, questionNumber?: number) =>
    connection.send(name, content, questionNumber),
  );
  const listenersByName = new Map<string, Set<(message: PluginMessage) => void>>();
  const openQuestions = new Map<number, (message: PluginMessage) => void>();
  let lastQuestionNumber = 0;

  run.keep(
    connection.listen(run.id, (message) => {
      if (message.questionNumber > 0) openQuestions.get(message.questionNumber)?.(message);
      else for (const listener of listenersByName.get(message.name) ?? []) listener(message);
    }),
  );

  return {
    listen: ({ isContent, name }, onArrive) => {
      const listeners = listenersByName.get(name) ?? new Set();
      const listener = run.protect((message: PluginMessage) => onArrive(readContent(message, isContent)));
      listenersByName.set(name, listeners.add(listener));
      return run.keep(() => listeners.delete(listener));
    },
    send: ({ content, name }) => {
      checkName(run.id, name);
      send(name, content);
    },
    ask: async ({ content, isAnswer, name }) => {
      checkName(run.id, name);
      lastQuestionNumber += 1;
      const questionNumber = lastQuestionNumber;
      const { promise, resolve } = Promise.withResolvers<PluginMessage | undefined>();
      const deadline = setTimeout(resolve, ANSWER_MILLISECONDS);
      openQuestions.set(questionNumber, resolve);
      send(name, content, questionNumber);
      const answer = await promise;
      clearTimeout(deadline);
      openQuestions.delete(questionNumber);
      try {
        return answer && readContent(answer, isAnswer);
      } catch (error) {
        run.fail('message', error);
        return undefined;
      }
    },
  };
};
