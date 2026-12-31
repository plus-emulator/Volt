import type { FurnitureDescriber } from '../building-controls.ts';
import type { ContractDraft } from './contract-draft.ts';

export interface ContractSectionsProps {
  readonly draft: ContractDraft;
  readonly describe: FurnitureDescriber;
}
