import type { HabboPage } from '@volt/interface';
import { loadText } from './load-text.ts';

const LINE_BREAK = /\r\n?|\n/;
const SIZE_SEPARATOR = '|';

export const loadHabboPage = async (folderUrl: string, path: string): Promise<HabboPage | undefined> => {
  const [firstLine = '', ...lines] = (await loadText(`${folderUrl}${path}`)).split(LINE_BREAK);
  const [title = ''] = firstLine.split(SIZE_SEPARATOR);
  return title || lines.length > 0 ? { title, markup: lines.join('\n') } : undefined;
};
