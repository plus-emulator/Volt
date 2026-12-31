import type { Treatment } from '@volt/world';
import type { TextReader } from '../window-texts.tsx';
import type { TreatmentChoice } from './create-treatment-choice.ts';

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
