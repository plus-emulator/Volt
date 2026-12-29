import type { Plugin } from '@volt/plugin-api';
import { createEffect, createSignal } from 'solid-js';
import { createCommandChoice } from './command-choice.ts';
import { CommandMenu } from './command-menu/command-menu.tsx';
import { askCommands, type CommandView } from './generated/messages.ts';

export const plugin: Plugin = {
  activate: (hotel) => {
    const [commands, setCommands] = createSignal<readonly CommandView[]>([]);
    const choice = createCommandChoice(hotel.chatField, commands);

    const refreshCommands = async (): Promise<void> => {
      const answer = await hotel.messages.ask(askCommands());
      if (answer) setCommands(answer.commands);
    };

    createEffect(
      () => hotel.chatField.text().startsWith(':'),
      (isCommand) => {
        if (isCommand) void refreshCommands();
      },
    );

    hotel.chatField.handleKeys(choice.hasTakenKey);
    hotel.addPart('chatBar', { id: 'menu', component: () => <CommandMenu choice={choice} hotel={hotel} /> });
  },
};
