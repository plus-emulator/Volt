import type { AvatarControls } from '../avatar-controls.ts';
import type { ChatField } from '../chat-field.ts';
import type { Contributions } from '../contributions.ts';
import { isComposing } from '../is-composing.ts';
import type { RoomSelection } from '../room-selection.ts';
import { readChatLine, WHISPER_COMMAND } from './read-chat-line.ts';

export interface ChatControls {
  readonly avatar: AvatarControls;
  readonly contributions: Contributions;
  readonly field: ChatField;
  readonly selection: RoomSelection;
  readonly readCommand: (line: string) => Promise<string>;
}

const EMPTY_WHISPER = /^:whisper \S+ $/;
const WHISPER_TARGET = /^:whisper \S+ /;

const sendLine = async (controls: ChatControls, isShouted: boolean): Promise<void> => {
  const { avatar, contributions, field, readCommand } = controls;
  const [whisperTarget = ''] = WHISPER_TARGET.exec(field.text()) ?? [];
  const line = field.takeMessage();
  field.changeText(whisperTarget);
  const [name = '', ...words] = line.split(/\s+/);
  const command = contributions.chatCommands.entries.find(({ id }) => `:${id}` === name);
  if (command) {
    command.onUse(words);
    return;
  }
  const { text, volume } = readChatLine(await readCommand(line), isShouted);
  if (text !== '') avatar.speak(text, volume);
};

const hasAdjustedWhisper = (key: string, { field, selection }: ChatControls): boolean => {
  const text = field.text();
  const selectedName = selection.avatar()?.name;
  if (key === ' ' && text === WHISPER_COMMAND && selectedName) field.changeText(`${text} ${selectedName} `);
  else if (key === 'Backspace' && EMPTY_WHISPER.test(text)) field.changeText('');
  else return false;
  return true;
};

export const takeChatKey = (event: KeyboardEvent, controls: ChatControls): void => {
  if (isComposing(event)) return;
  if (controls.field.offerKey(event) || hasAdjustedWhisper(event.key, controls)) event.preventDefault();
  else if (event.key === 'Enter') {
    event.preventDefault();
    void sendLine(controls, event.shiftKey);
  }
};
