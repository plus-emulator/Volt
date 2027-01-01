import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { keepAchievementTexts, packBadgeTexts } from './pack-badge-texts.ts';
import {
  listMissingTexts,
  packCarriedItemTitles,
  packEffectTitles,
  packFirstRoomTexts,
  packFurnitureClassTitles,
  packMessageTexts,
  packPosterDescriptions,
  packPosterTitles,
  packQuizTexts,
  packTargetedOfferTexts,
  packReportTopics,
  packWaitingLines,
  packWindowTexts,
  packWiredTexts,
} from './pack-message-texts.ts';
import { packFigureRules } from './pack-figure-rules.ts';
import { packFurnitureColors } from './pack-furniture-colors.ts';
import { packFurnitureNames } from './pack-furniture-names.ts';
import { packFurnitureDescriptions, packFurnitureTitles } from './pack-furniture-titles.ts';
import { packFurnitureClasses } from './pack-furniture-classes.ts';
import { packFurnitureGarments } from './pack-furniture-garments.ts';
import { packFurnitureTraits } from './pack-furniture-traits.ts';
import { packShopOfferIds, packWarehouseOfferIds } from './pack-offer-ids.ts';
import { packPetProducts } from './pack-pet-products.ts';
import { packPetTitles } from './pack-pet-titles.ts';
import { packProductTitles } from './pack-product-titles.ts';
import { packEffectNames, packPetNames } from './pack-art-names.ts';
import { packProgressTexts, packQuestTexts } from './pack-progress-texts.ts';
import { packTreatments } from './pack-treatments.ts';
import { packWardrobe } from './pack-wardrobe.ts';
import { loadJson } from './read-json.ts';

const [gamedataFolder, petsPath, outputFolder] = process.argv.slice(2);
if (!gamedataFolder || !petsPath || !outputFolder) {
  throw new Error('Usage: pack-assets <gamedata folder> <pets.json> <output folder>');
}

const [
  furnitureCatalogue,
  figureCatalogue,
  figureMap,
  avatarActions,
  petCatalogue,
  effectCatalogue,
  productCatalogue,
  hotelTexts,
] = await Promise.all(
  [
    join(gamedataFolder, 'FurnitureData.json'),
    join(gamedataFolder, 'FigureData.json'),
    join(gamedataFolder, 'FigureMap.json'),
    join(gamedataFolder, 'HabboAvatarActions.json'),
    petsPath,
    join(gamedataFolder, 'EffectMap.json'),
    join(gamedataFolder, 'ProductData.json'),
    join(gamedataFolder, 'ExternalTexts.json'),
  ].map(loadJson),
);
const isComplete =
  furnitureCatalogue &&
  figureCatalogue &&
  figureMap &&
  avatarActions &&
  petCatalogue &&
  effectCatalogue &&
  productCatalogue &&
  hotelTexts;
if (!isComplete) throw new Error('The gamedata folder is incomplete');

const badgeTexts = packBadgeTexts(hotelTexts);
await mkdir(outputFolder, { recursive: true });
await Promise.all([
  writeFile(join(outputFolder, 'furniture-names.txt'), packFurnitureNames(furnitureCatalogue)),
  writeFile(join(outputFolder, 'furniture-titles.txt'), packFurnitureTitles(furnitureCatalogue)),
  writeFile(join(outputFolder, 'furniture-descriptions.txt'), packFurnitureDescriptions(furnitureCatalogue)),
  writeFile(join(outputFolder, 'furniture-garments.txt'), packFurnitureGarments(furnitureCatalogue, figureCatalogue)),
  writeFile(join(outputFolder, 'furniture-treatments.txt'), packTreatments(furnitureCatalogue)),
  writeFile(join(outputFolder, 'furniture-traits.txt'), packFurnitureTraits(furnitureCatalogue)),
  writeFile(join(outputFolder, 'furniture-classes.txt'), packFurnitureClasses(furnitureCatalogue)),
  writeFile(join(outputFolder, 'furniture-class-titles.txt'), packFurnitureClassTitles(hotelTexts)),
  writeFile(join(outputFolder, 'furniture-colors.txt'), packFurnitureColors(furnitureCatalogue)),
  writeFile(join(outputFolder, 'shop-offer-ids.txt'), packShopOfferIds(furnitureCatalogue)),
  writeFile(join(outputFolder, 'warehouse-offer-ids.txt'), packWarehouseOfferIds(furnitureCatalogue)),
  writeFile(join(outputFolder, 'product-titles.txt'), packProductTitles(productCatalogue, furnitureCatalogue)),
  writeFile(join(outputFolder, 'badge-texts.txt'), badgeTexts),
  writeFile(join(outputFolder, 'achievement-texts.txt'), keepAchievementTexts(badgeTexts)),
  writeFile(join(outputFolder, 'message-texts.txt'), packMessageTexts(hotelTexts)),
  writeFile(join(outputFolder, 'progress-texts.txt'), packProgressTexts(hotelTexts)),
  writeFile(join(outputFolder, 'quest-texts.txt'), packQuestTexts(hotelTexts)),
  writeFile(join(outputFolder, 'quiz-texts.txt'), packQuizTexts(hotelTexts)),
  writeFile(join(outputFolder, 'targeted-offer-texts.txt'), packTargetedOfferTexts(hotelTexts)),
  writeFile(join(outputFolder, 'first-room-texts.txt'), packFirstRoomTexts(hotelTexts)),
  writeFile(join(outputFolder, 'waiting-lines.txt'), packWaitingLines(hotelTexts)),
  writeFile(join(outputFolder, 'window-texts.txt'), packWindowTexts(hotelTexts)),
  writeFile(join(outputFolder, 'wired-texts.txt'), packWiredTexts(hotelTexts)),
  writeFile(join(outputFolder, 'report-topics.txt'), packReportTopics(hotelTexts)),
  writeFile(join(outputFolder, 'effect-names.txt'), packEffectNames(effectCatalogue)),
  writeFile(join(outputFolder, 'effect-titles.txt'), packEffectTitles(hotelTexts)),
  writeFile(join(outputFolder, 'carried-item-titles.txt'), packCarriedItemTitles(hotelTexts)),
  writeFile(join(outputFolder, 'poster-titles.txt'), packPosterTitles(hotelTexts)),
  writeFile(join(outputFolder, 'poster-descriptions.txt'), packPosterDescriptions(hotelTexts)),
  writeFile(join(outputFolder, 'pet-names.txt'), packPetNames(petCatalogue)),
  writeFile(join(outputFolder, 'figure-rules.txt'), packFigureRules(figureCatalogue)),
  writeFile(join(outputFolder, 'pet-titles.txt'), packPetTitles(hotelTexts)),
  writeFile(join(outputFolder, 'pet-products.txt'), packPetProducts(furnitureCatalogue)),
  writeFile(
    join(outputFolder, 'wardrobe.json'),
    JSON.stringify(packWardrobe(figureCatalogue, figureMap, avatarActions)),
  ),
]);

const missingKeys = listMissingTexts(hotelTexts);
if (missingKeys.length > 0) {
  console.warn(`ExternalTexts.json lacks these texts, so the client shows their keys:`);
  for (const key of missingKeys) console.warn(`  ${key}`);
}
