import { dirname, join } from 'node:path';
import { findRelativePaths } from './find-escapes.ts';

const APP_SOURCE = 'apps/hotel/source/';
const OWN_PACKAGE = '@volt/hotel/';
const START_FILES = [
  'connection.ts',
  'hotel-art.ts',
  'hotel-world.ts',
  'load-first-room-texts.ts',
  'loading-extras.ts',
  'main.tsx',
  'open-plugins.ts',
  'start-hotel.ts',
];
const FREE_NAMES = new Set(['controls', ...START_FILES]);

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
  themes: ['hotel-files', 'kept-choices'],
  updates: ['hotel-files'],
};

const readTopName = (path: string): string => path.slice(APP_SOURCE.length).split('/')[0] ?? '';

export const findFolderViolations = (path: string, content: string): readonly string[] => {
  if (!path.startsWith(APP_SOURCE)) return [];
  if (content.includes(OWN_PACKAGE)) return ['a file of the app imports another one by its relative path'];
  const topName = readTopName(path);
  if (FREE_NAMES.has(topName)) return [];
  if (path === `${APP_SOURCE}${topName}`) return ['a new file of the app needs a folder'];
  const allowedFolders = ALLOWED_FOLDERS[topName];
  if (!allowedFolders) return [`${topName} has no entry in app-folders.ts`];
  return findRelativePaths(content)
    .map((target) => join(dirname(path), target))
    .filter((target) => target.startsWith(APP_SOURCE) && ![topName, ...allowedFolders].includes(readTopName(target)))
    .map((target) => `${topName} may not import ${target.slice(APP_SOURCE.length)}`);
};
