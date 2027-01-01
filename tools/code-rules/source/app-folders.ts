import { dirname, join } from 'node:path';

const APP_SOURCE = 'apps/hotel/source/';
const RELATIVE_FILE = /['"](\.{1,2}\/[^'"]+)['"]/g;
const FREE_FOLDERS = new Set(['', 'controls']);

const ALLOWED_FOLDERS: Readonly<Record<string, readonly string[]>> = {
  arena: ['hotel-files', 'interaction', 'room-view'],
  'chat-commands': ['controls', 'room-view'],
  'furniture-facts': ['hotel-files', 'room-view'],
  'hotel-files': [],
  interaction: ['hotel-files', 'kept-choices', 'room-view'],
  'kept-choices': [],
  links: ['hotel-files'],
  previews: ['hotel-files', 'room-view'],
  'room-rules': ['controls'],
  'room-view': ['hotel-files'],
  'shared-modules': [],
  sounds: ['hotel-files'],
};

const readFolder = (path: string): string => {
  const names = path.slice(APP_SOURCE.length).split('/');
  return names.length > 1 ? (names[0] ?? '') : '';
};

export const findFolderViolations = (path: string, content: string): readonly string[] => {
  const folder = readFolder(path);
  if (!path.startsWith(APP_SOURCE) || FREE_FOLDERS.has(folder)) return [];
  const allowedFolders = ALLOWED_FOLDERS[folder];
  if (!allowedFolders) return [`${folder} has no entry in app-folders.ts`];
  return [...content.matchAll(RELATIVE_FILE)]
    .map(([, target = '']) => join(dirname(path), target))
    .filter((target) => target.startsWith(APP_SOURCE) && ![folder, ...allowedFolders].includes(readFolder(target)))
    .map((target) => `${folder} may not import ${target.slice(APP_SOURCE.length)}`);
};
