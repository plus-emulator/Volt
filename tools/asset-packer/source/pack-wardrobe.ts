import { type JsonObject, readObjects } from './read-json.ts';

const ID_RADIX = 36;

interface PackedWardrobe {
  readonly bundleNames: readonly string[];
  readonly palettes: Readonly<Record<string, Readonly<Record<string, string>>>>;
  readonly clothing: Readonly<Record<string, string>>;
  readonly heldItems: Readonly<Record<string, string>>;
}

const indexBundles = (figureMap: JsonObject): ReadonlyMap<string, string> => {
  const bundles = new Map<string, string>();
  for (const [bundleNumber, { parts }] of readObjects(figureMap['libraries']).entries()) {
    for (const { id, type } of readObjects(parts)) {
      const part = `${String(type)}.${String(id)}`;
      if (!bundles.has(part)) bundles.set(part, bundleNumber.toString(ID_RADIX));
    }
  }
  return bundles;
};

const packPalette = (palette: JsonObject): Readonly<Record<string, string>> =>
  Object.fromEntries(readObjects(palette['colors']).map(({ hexCode, id }) => [String(id), String(hexCode)]));

const packHeldItems = ({ actions }: JsonObject): Readonly<Record<string, string>> => {
  const carrying = readObjects(actions).find(({ id }) => id === 'CarryItem');
  return Object.fromEntries(readObjects(carrying?.['params']).map(({ id, value }) => [String(id), String(value)]));
};

export const packWardrobe = (
  figureCatalogue: JsonObject,
  figureMap: JsonObject,
  avatarActions: JsonObject,
): PackedWardrobe => {
  const bundles = indexBundles(figureMap);
  const palettes = new Map(
    readObjects(figureCatalogue['palettes']).map((palette) => [palette['id'], packPalette(palette)]),
  );
  const findBundle = ({ id, type }: JsonObject): string | undefined => bundles.get(`${String(type)}.${String(id)}`);
  const packParts = (parts: unknown): string => {
    const garmentParts = readObjects(parts);
    const mappedParts = garmentParts.filter((part) => findBundle(part) !== undefined).toReversed();
    return garmentParts
      .map((part) => {
        const { colorindex, id, type } = part;
        const relatedPart = mappedParts.find((mapped) => mapped['type'] === type) ?? mappedParts[0] ?? {};
        const bundleNumber = findBundle(part) ?? findBundle(relatedPart) ?? '';
        return `${String(type)}.${String(id)}.${String(colorindex)}.${bundleNumber}`;
      })
      .join(' ');
  };
  const packGarment = ({ hiddenLayers, id, parts }: JsonObject, garmentType: string): readonly [string, string] => {
    const hiddenTypes = readObjects(hiddenLayers).map(({ partType }) => String(partType));
    const suffix = hiddenTypes.length > 0 ? `/${hiddenTypes.join(' ')}` : '';
    return [`${garmentType}-${String(id)}`, `${packParts(parts)}${suffix}`];
  };
  const garmentTypes = readObjects(figureCatalogue['setTypes']);
  return {
    heldItems: packHeldItems(avatarActions),
    bundleNames: readObjects(figureMap['libraries']).map(({ id }) => String(id)),
    palettes: Object.fromEntries(
      garmentTypes.map(({ paletteId, type }) => [String(type), palettes.get(paletteId) ?? {}]),
    ),
    clothing: Object.fromEntries(
      garmentTypes.flatMap(({ sets, type }) => readObjects(sets).map((garment) => packGarment(garment, String(type)))),
    ),
  };
};
