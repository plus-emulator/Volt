export type PlantTreatment = 'revived' | 'rebred' | 'fertilised';

export type NestRefusal = 'missing' | 'unsuitable' | 'unreachable';

export type PetNews =
  | {
      readonly kind: 'treated';
      readonly treatment: PlantTreatment;
      readonly petName: string;
      readonly playerName: string;
    }
  | { readonly kind: 'bred'; readonly rarity: number }
  | { readonly kind: 'nestRefused'; readonly refusal: NestRefusal };
