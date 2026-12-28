import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { packFurnitureNames } from './pack-furniture-names.ts';
import { packFurnitureTitles } from './pack-furniture-titles.ts';
import { packEffectNames, packPetNames } from './pack-art-names.ts';
import { packWardrobe } from './pack-wardrobe.ts';
import { loadJson } from './read-json.ts';

const [gamedataFolder, outputFolder] = process.argv.slice(2);
if (!gamedataFolder || !outputFolder) throw new Error('Usage: pack-assets <gamedata folder> <output folder>');

const [furnitureCatalogue, figureCatalogue, figureMap, avatarActions, petCatalogue, effectCatalogue] =
  await Promise.all(
    [
      'FurnitureData.json',
      'FigureData.json',
      'FigureMap.json',
      'HabboAvatarActions.json',
      'pets.json',
      'EffectMap.json',
    ].map((name) => loadJson(join(gamedataFolder, name))),
  );
const isComplete =
  furnitureCatalogue && figureCatalogue && figureMap && avatarActions && petCatalogue && effectCatalogue;
if (!isComplete) throw new Error('The gamedata folder is incomplete');

await mkdir(outputFolder, { recursive: true });
await Promise.all([
  writeFile(join(outputFolder, 'furniture-names.txt'), packFurnitureNames(furnitureCatalogue)),
  writeFile(join(outputFolder, 'furniture-titles.txt'), packFurnitureTitles(furnitureCatalogue)),
  writeFile(join(outputFolder, 'effect-names.txt'), packEffectNames(effectCatalogue)),
  writeFile(join(outputFolder, 'pet-names.txt'), packPetNames(petCatalogue)),
  writeFile(
    join(outputFolder, 'wardrobe.json'),
    JSON.stringify(packWardrobe(figureCatalogue, figureMap, avatarActions)),
  ),
]);
