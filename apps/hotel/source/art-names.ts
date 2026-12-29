import { loadText } from './load-text.ts';

export const loadArtNames = async (url: string): Promise<readonly string[]> => (await loadText(url)).split('\n');
