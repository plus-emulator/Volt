import type { ProgressDescriber } from '@volt/interface';

const readName = (key: string): string => {
  const words = key.slice(key.lastIndexOf('.') + 1).replaceAll('_', ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
};

export const loadProgressDescriber = async (url: string): Promise<ProgressDescriber> => {
  const lines = (await (await fetch(url)).text()).split('\n');
  const linesByKey = new Map(lines.map((line) => [line.slice(0, line.indexOf('\t')), line]));
  return (key) => {
    const [, title = '', text = '', hint = ''] = linesByKey.get(key)?.split('\t') ?? [];
    return { title: title || readName(key), text, hint };
  };
};
