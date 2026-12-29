import { type ServerQuestion, isListOf, isRecordOf, isText } from '@volt/plugin-api';

export interface CommandView {
  readonly name: string;
  readonly usage: string;
  readonly description: string;
}

export interface CommandsAnswer {
  readonly commands: readonly CommandView[];
}

const isCommandView = isRecordOf<CommandView>({ name: isText, usage: isText, description: isText });

const isCommandsAnswer = isRecordOf<CommandsAnswer>({ commands: isListOf(isCommandView) });

export const askCommands = (): ServerQuestion<CommandsAnswer> => ({
  name: 'commandlist.commands',
  content: {},
  isAnswer: isCommandsAnswer,
});
