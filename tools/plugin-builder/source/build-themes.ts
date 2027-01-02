import {
  constants,
  copyFileSync,
  cpSync,
  existsSync,
  globSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { readThemeManifest, type ThemeManifest } from '@volt/plugin-api/theme-description';
import { bundleFolder } from './bundle-folder.ts';

const [targetFolder = 'dist/themes'] = process.argv.slice(2);
const INPUT = 'source/theme.tsx';
const SHARED_FOLDER = 'themes/shared/public';
const SHARED_SHEET = 'shapes.css';

const copyPublicFiles = (path: string, outputFolder: string): void => {
  rmSync(outputFolder, { recursive: true, force: true });
  mkdirSync(outputFolder, { recursive: true });
  const publicFolder = join(path, 'public');
  if (existsSync(publicFolder)) cpSync(publicFolder, outputFolder, { recursive: true });
};

const buildCode = async (path: string, outputFolder: string, manifest: ThemeManifest): Promise<ThemeManifest> => {
  const { entry, styles } = await bundleFolder({ path, input: INPUT, outputFolder });
  return { ...manifest, entry, styles: [...(manifest.styles ?? []), ...styles] };
};

const findMissingFile = (outputFolder: string, { entry, images = {}, styles = [] }: ThemeManifest) => {
  const pictures = Object.values(images).map((picture) => (typeof picture === 'string' ? picture : picture.file));
  return [...(entry ? [entry] : []), ...styles, ...pictures].find((file) => !existsSync(join(outputFolder, file)));
};

const buildTheme = async (manifestPath: string): Promise<void> => {
  const path = dirname(manifestPath);
  const written = readThemeManifest(manifestPath, JSON.parse(readFileSync(manifestPath, 'utf8')));
  const outputFolder = join(targetFolder, written.id);
  const hasCode = existsSync(join(path, INPUT));
  if (!hasCode) copyPublicFiles(path, outputFolder);
  const manifest = hasCode ? await buildCode(path, outputFolder, written) : written;
  copyFileSync(join(SHARED_FOLDER, SHARED_SHEET), join(outputFolder, SHARED_SHEET), constants.COPYFILE_EXCL);
  const missingFile = findMissingFile(outputFolder, manifest);
  if (missingFile) throw new Error(`${manifestPath} names ${missingFile}, which is not in the folder public`);
  writeFileSync(join(outputFolder, 'theme.json'), JSON.stringify(manifest));
};

await Promise.all(globSync('themes/*/theme.json').map(buildTheme));
