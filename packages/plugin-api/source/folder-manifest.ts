import { type Guard, isText } from '@volt/world/guards';

const RELEASE_FOLDER = /^releases\/[a-z\d][\w.+-]*\/$/i;
const FILE_PATH = /^(?:[\w@+-][\w.@+-]*\/)*[\w@+-][\w.@+-]*$/;
const FOLDER_ID = /^[a-z][a-z\d-]*$/;

export const isReleaseFolder: Guard<string> = (value): value is string => isText(value) && RELEASE_FOLDER.test(value);

export const isFilePath: Guard<string> = (value): value is string => isText(value) && FILE_PATH.test(value);

export const isFolderId: Guard<string> = (value): value is string => isText(value) && FOLDER_ID.test(value);

export const locateRelease = (folderUrl: string, releaseFolder = ''): string =>
  `${folderUrl}/${releaseFolder}`.replace(/\/+$/, '');

const readVersion = (version: string): readonly [major: number, minor: number] => {
  const [major = Number.NaN, minor = Number.NaN] = version.split('.').map(Number);
  return [major, minor];
};

export const isMadeFor = (neededVersion: string, ownVersion: string): boolean => {
  const [neededMajor, neededMinor] = readVersion(neededVersion);
  const [ownMajor, ownMinor] = readVersion(ownVersion);
  return neededMajor === ownMajor && neededMinor <= ownMinor;
};
