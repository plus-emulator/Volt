import { countTextFailures, loadText } from './load-text.ts';

export const keepLoaded = <Content>(load: (forget: () => void) => Promise<Content>): (() => Promise<Content>) => {
  let content: Promise<Content> | undefined;
  const forget = (): void => {
    content = undefined;
  };
  const loadAgain = async (): Promise<Content> => {
    const earlierFailures = countTextFailures();
    try {
      const loaded = await load(forget);
      if (countTextFailures() > earlierFailures) forget();
      return loaded;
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
): (() => Promise<Content>) => keepLoaded(async () => read(await loadText(url)));
