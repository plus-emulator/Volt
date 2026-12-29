import type { WiredContract } from '@volt/world';
import type { BuildingControls } from '../building-controls.ts';

export interface ContractFieldsProps {
  readonly contract: WiredContract;
  readonly building: BuildingControls;
  readonly canChange: boolean;
  readonly onChange: (change: Partial<WiredContract>) => void;
}
