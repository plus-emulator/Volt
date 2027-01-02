import {
  type Guard,
  isDictionaryOf,
  isListOf,
  isMissingOr,
  isNumber,
  isRecordOf,
  isText,
  isTrueOrFalse,
} from '@volt/world/guards';
import { isFilePath, isFolderId, isMadeFor, isReleaseFolder } from './folder-manifest.ts';

export interface StretchedPicture {
  readonly file: string;
  readonly slice: readonly number[];
}

export interface ThemeManifest {
  readonly id: string;
  readonly version: string;
  readonly contract: string;
  readonly name: string | undefined;
  readonly base: string | undefined;
  readonly values: Readonly<Record<string, string>> | undefined;
  readonly images: Readonly<Record<string, string | StretchedPicture>> | undefined;
  readonly styles: readonly string[] | undefined;
  readonly hasDarkMode: boolean | undefined;
  readonly hasGlassClarity: boolean | undefined;
  readonly entry: string | undefined;
}

export const THEME_CONTRACT = '2.1';
export const STANDARD_THEME_ID = 'standard';

const VALUE_NAME = /^--[a-z][a-z\d-]*$/;
const PICTURE_NAME = /^(?:art|icon)-[a-z\d-]+$/;
const STRETCHED_NAME = /^art-/;
const PICTURE_ADDRESS = /url\s*\(|image-set\s*\(|@import/i;
const SIDES = 4;

const isSliceSize: Guard<number> = (value): value is number => isNumber(value) && Number.isInteger(value) && value >= 0;
const isStretchedPicture = isRecordOf<StretchedPicture>({ file: isFilePath, slice: isListOf(isSliceSize, SIDES) });
const isPicture = (value: unknown): value is string | StretchedPicture =>
  isFilePath(value) || isStretchedPicture(value);

const isThemeManifest = isRecordOf<ThemeManifest>({
  id: isFolderId,
  version: isText,
  contract: isText,
  name: isMissingOr(isText),
  base: isMissingOr(isReleaseFolder),
  values: isMissingOr(isDictionaryOf(isText)),
  images: isMissingOr(isDictionaryOf(isPicture)),
  styles: isMissingOr(isListOf(isFilePath)),
  hasDarkMode: isMissingOr(isTrueOrFalse),
  hasGlassClarity: isMissingOr(isTrueOrFalse),
  entry: isMissingOr(isFilePath),
});

const findWrongValue = ({ values = {} }: ThemeManifest): string | undefined =>
  Object.entries(values).find(([name, value]) => !VALUE_NAME.test(name) || PICTURE_ADDRESS.test(value))?.[0];

const isFitting = (name: string, picture: string | StretchedPicture): boolean =>
  PICTURE_NAME.test(name) &&
  (STRETCHED_NAME.test(name) ? typeof picture !== 'string' && picture.slice.length === SIDES : isText(picture));

const findWrongPicture = ({ images = {} }: ThemeManifest): string | undefined =>
  Object.entries(images).find(([name, picture]) => !isFitting(name, picture))?.[0];

export const readThemeManifest = (path: string, manifest: unknown): ThemeManifest => {
  if (!isThemeManifest(manifest)) throw new Error(`${path} is incomplete`);
  if (!isMadeFor(manifest.contract, THEME_CONTRACT)) {
    throw new Error(`${path} needs theme contract ${manifest.contract}, and this client has ${THEME_CONTRACT}`);
  }
  const wrongName = findWrongValue(manifest) ?? findWrongPicture(manifest);
  if (wrongName !== undefined) throw new Error(`${path} gives ${wrongName} a value that it cannot have`);
  return manifest;
};
