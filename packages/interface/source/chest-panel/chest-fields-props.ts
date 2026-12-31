import type { ChestDisplay } from '@volt/world';

export interface ChestFieldsProps {
  readonly settings: ChestDisplay;
  readonly onChange: (change: Partial<ChestDisplay>) => void;
}
