import type { ScreenChoices, ScreenKeyboard, ScreenMessage, WiredScreen } from '@volt/world';

export const readKeyboard = ({ content }: WiredScreen): ScreenKeyboard | undefined =>
  content.kind === 'keyboard' ? content : undefined;

export const readChoices = ({ content }: WiredScreen): ScreenChoices | undefined =>
  content.kind === 'choices' ? content : undefined;

export const readMessage = ({ content }: WiredScreen): ScreenMessage | undefined =>
  content.kind === 'keyboard' || content.kind === 'choices' ? undefined : content;
