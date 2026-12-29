import type { PacketReader } from './packet-reader.ts';
import type { PacketWriter } from './packet-writer.ts';

const SCREEN_TYPES = { notification: 0, warning: 1, confirmation: 2, keyboard: 3, choices: 5 };

interface ScreenChoice {
  readonly name: string;
  readonly text: string;
}

interface ScreenMessage {
  readonly kind: 'notification' | 'warning' | 'confirmation';
  readonly body: string;
  readonly mainButton: string;
  readonly otherButton: string | undefined;
}

interface ScreenKeyboard {
  readonly kind: 'keyboard';
  readonly keys: readonly number[];
  readonly hasLetterArrows: boolean;
  readonly isRepeating: boolean;
}

interface ScreenChoices {
  readonly kind: 'choices';
  readonly name: string;
  readonly choices: readonly ScreenChoice[];
}

export interface WiredScreen {
  readonly furnitureId: number;
  readonly group: string;
  readonly title: string;
  readonly content: ScreenMessage | ScreenKeyboard | ScreenChoices;
}

type ContentReader = (reader: PacketReader) => WiredScreen['content'];

const readNotification: ContentReader = (reader) => ({
  kind: 'notification',
  body: reader.readString(),
  mainButton: reader.readString(),
  otherButton: undefined,
});

const CONTENT_READERS: ReadonlyMap<number, ContentReader> = new Map<number, ContentReader>([
  [
    SCREEN_TYPES.warning,
    (reader) => ({
      kind: 'warning',
      body: reader.readString(),
      mainButton: reader.readString(),
      otherButton: reader.readBoolean() ? reader.readString() : undefined,
    }),
  ],
  [
    SCREEN_TYPES.confirmation,
    (reader) => ({
      kind: 'confirmation',
      body: reader.readString(),
      mainButton: reader.readString(),
      otherButton: reader.readString(),
    }),
  ],
  [
    SCREEN_TYPES.keyboard,
    (reader) => ({
      kind: 'keyboard',
      keys: reader.readList((entry) => entry.readInteger()),
      hasLetterArrows: reader.readBoolean(),
      isRepeating: reader.readBoolean(),
    }),
  ],
  [
    SCREEN_TYPES.choices,
    (reader) => ({
      kind: 'choices',
      name: reader.readString(),
      choices: reader.readList((entry) => ({ name: entry.readString(), text: entry.readString() })),
    }),
  ],
]);

export const readWiredScreen = (reader: PacketReader): WiredScreen => {
  const furnitureId = reader.readInteger();
  const readContent = CONTENT_READERS.get(reader.readShort()) ?? readNotification;
  return { furnitureId, group: reader.readString(), title: reader.readString(), content: readContent(reader) };
};

export const writeWiredScreen = (writer: PacketWriter, { content, furnitureId, group, title }: WiredScreen): void => {
  writer.writeInteger(furnitureId).writeShort(SCREEN_TYPES[content.kind]).writeString(group).writeString(title);
  if (content.kind === 'keyboard') {
    writer.writeIntegerList(content.keys).writeBoolean(content.hasLetterArrows).writeBoolean(content.isRepeating);
  } else if (content.kind === 'choices') {
    writer.writeString(content.name).writeInteger(content.choices.length);
    for (const { name, text } of content.choices) writer.writeString(name).writeString(text);
  } else {
    writer.writeString(content.body).writeString(content.mainButton);
    if (content.kind === 'warning') writer.writeBoolean(content.otherButton !== undefined);
    if (content.otherButton !== undefined) writer.writeString(content.otherButton);
  }
};
