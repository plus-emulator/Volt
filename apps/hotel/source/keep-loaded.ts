import { loadText } from './load-text.ts';

export const keepLoaded = <Content>(load: (forget: () => void) => Promise<Content>): (() => Promise<Content>) => {
  let content: Promise<Content> | undefined;
  const forget = (): void => {
    content = undefined;
  };
  const loadAgain = async (): Promise<Content> => {
    try {
      return await load(forget);
    } catch (error) {
      forget();
      throw error;
    }
  };
  return () => {
    content ??= loadAgain();
    return content;
  };
};

export const keepText = <Content>(
  url: string,
  read: (text: string) => Content | Promise<Content>,
): (() => Promise<Content>) => keepLoaded(async (forget) => read(await loadText(url, forget)));
