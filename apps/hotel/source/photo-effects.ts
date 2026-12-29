import type { PhotoEffect } from '@volt/interface';

const BLENDS = ['source-over', 'multiply', 'overlay', 'hard-light'] as const;

const readEffect = (line: string, position: number): PhotoEffect => {
  const [kind, name = '', title = '', level, look = ''] = line.split('\t');
  const description = { name, title, position, neededLevel: Number(level) };
  if (kind === 'color') return { ...description, kind, matrix: look.split(',').map(Number) };
  const blend = BLENDS.find((known) => known === look) ?? 'source-over';
  return { ...description, kind: kind === 'frame' ? 'frame' : 'texture', blend };
};

export const loadPhotoEffects = async (url: string): Promise<readonly PhotoEffect[]> => {
  const response = await fetch(url);
  return response.ok ? (await response.text()).split('\n').map(readEffect) : [];
};
