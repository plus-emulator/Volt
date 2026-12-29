import type { AvatarControls } from '../avatar-controls.ts';
import type { ChatField } from '../chat-field.ts';
import type { Contributions } from '../contributions.ts';
import { readChatLine } from './read-chat-line.ts';

export interface ChatControls {
  readonly avatar: AvatarControls;
  readonly contributions: Contributions;
  readonly field: ChatField;
  readonly readCommand: (line: string) => Promise<string>;
}

const sendLine = async (controls: ChatControls, isShouted: boolean): Promise<void> => {
  const { avatar, contributions, field, readCommand } = controls;
  const line = field.text().trim();
  field.changeText('');
  const [name = '', ...words] = line.split(/\s+/);
  const command = contributions.chatCommands.entries.find(({ id }) => `:${id}` === name);
  if (command) {
    command.onUse(words);
    return;
  }
  const { text, volume } = readChatLine(await readCommand(line), isShouted);
  if (text !== '') avatar.speak(text, volume);
};

export const takeChatKey = (event: KeyboardEvent, controls: ChatControls): void => {
  if (event.isComposing) return;
  if (controls.field.offerKey(event)) event.preventDefault();
  else if (event.key === 'Enter') void sendLine(controls, event.shiftKey);
};
