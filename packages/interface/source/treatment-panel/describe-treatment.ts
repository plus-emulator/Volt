import { type Avatar, findTreatment, type Treatment } from '@volt/world';
import type { TextReader } from '../window-texts.tsx';

export interface TreatmentChoice {
  readonly pet: Avatar;
  readonly productName: string;
  readonly treatment: Treatment;
}

const USE_KEYS = {
  coat: 'infostand.button.useproduct_shampoo',
  hairstyle: 'infostand.button.useproduct_custom_part',
  hairDye: 'infostand.button.useproduct_custom_part_shampoo',
  saddle: 'infostand.button.useproduct_saddle',
  revived: 'infostand.button.revive_monsterplant',
  rebred: 'infostand.button.rebreed_monsterplant',
  fertilised: 'infostand.button.fertilize_monsterplant',
} as const satisfies Record<Treatment, string>;

const HORSE_KEYS = { title: 'useproduct.widget.title', consent: 'useproduct.widget.use' } as const;
const TREATMENT_KEYS = {
  coat: { ...HORSE_KEYS, product: 'shampoo' },
  hairstyle: { ...HORSE_KEYS, product: 'custompart' },
  hairDye: { ...HORSE_KEYS, product: 'custompartshampoo' },
  saddle: { ...HORSE_KEYS, product: 'saddle' },
  revived: {
    title: 'useproduct.widget.title.monsterplant',
    consent: 'useproduct.widget.revive',
    product: 'revive_monsterplant',
  },
  rebred: {
    title: 'useproduct.widget.title.monsterplant_rebreed',
    consent: 'useproduct.widget.rebreed',
    product: 'rebreed_monsterplant',
  },
  fertilised: {
    title: 'useproduct.widget.title.monsterplant_fertilize',
    consent: 'useproduct.widget.fertilize',
    product: 'fertilize_monsterplant',
  },
} as const satisfies Record<Treatment, object>;

export interface TreatmentQuestion {
  readonly title: string;
  readonly text: string;
  readonly warning: string;
  readonly consent: string;
}

export const describeTreatment = (
  readText: TextReader,
  { pet, productName, treatment }: TreatmentChoice,
): TreatmentQuestion => {
  const { consent, product, title } = TREATMENT_KEYS[treatment];
  return {
    title: readText(title, { name: pet.name }),
    text: readText(`useproduct.widget.text.${product}`, { productName }),
    warning: readText(`useproduct.widget.info.${product}`),
    consent: readText(consent),
  };
};

export const nameUse = (readText: TextReader, className: string, pet: Avatar): string => {
  const treatment = findTreatment(className);
  if (!treatment) return '';
  const isReplacement = treatment === 'saddle' && pet.hasSaddle;
  return readText(isReplacement ? 'infostand.button.replaceproduct_saddle' : USE_KEYS[treatment]);
};
