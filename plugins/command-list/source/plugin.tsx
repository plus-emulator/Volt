import type { Plugin } from '@volt/plugin-api';
import { createEffect, createSignal } from 'solid-js';
import './command-colors.css';
import { createCommandChoice } from './command-choice.ts';
import { CommandMenu } from './command-menu/command-menu.tsx';
import { CommandPanel } from './command-panel/command-panel.tsx';
import { askCommands, type CommandView } from './generated/messages.ts';

const LIST_COMMAND = ':commands';
const PANEL_WIDTH = 430;

export const plugin: Plugin = {
  activate: (hotel) => {
    const { chatField, text } = hotel;
    const [commands, setCommands] = createSignal<readonly CommandView[]>([]);
    const choice = createCommandChoice(chatField, commands);

    const refreshCommands = async (): Promise<void> => {
      const answer = await hotel.messages.ask(askCommands());
      if (answer) setCommands(answer.commands);
    };

    void refreshCommands();
    createEffect(
      () => chatField.text().startsWith(':'),
      (isCommand) => {
        if (isCommand) void refreshCommands();
      },
    );

    const panel = hotel.addPanel({
      id: 'commands',
      title: text('list.title'),
      width: PANEL_WIDTH,
      component: () => <CommandPanel commands={commands()} hotel={hotel} onPick={choice.pick} onClose={panel.close} />,
    });
    const hasOpenedPanel = ({ key }: KeyboardEvent): boolean => {
      if (key !== 'Enter' || chatField.text().trim() !== LIST_COMMAND || commands().length === 0) return false;
      chatField.write('');
      panel.open();
      return true;
    };

    chatField.handleKeys((event) => hasOpenedPanel(event) || choice.hasTakenKey(event));
    hotel.addPart('chatBar', { id: 'menu', component: () => <CommandMenu choice={choice} hotel={hotel} /> });
  },
};
