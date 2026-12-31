import type { ChestPageProps } from './chest-page-props.ts';

export interface ChestWindowProps extends ChestPageProps {
  readonly typeName: string;
  readonly onClose: () => void;
}
