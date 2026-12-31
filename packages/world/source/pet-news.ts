export type PlantTreatment = 'revived' | 'rebred' | 'fertilised';

export type PetNews =
  | {
      readonly kind: 'treated';
      readonly treatment: PlantTreatment;
      readonly petName: string;
      readonly playerName: string;
    }
  | { readonly kind: 'leveledUp'; readonly petName: string; readonly level: number; readonly figure: string }
  | { readonly kind: 'scratched'; readonly petName: string };
