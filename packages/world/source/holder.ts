export interface HolderReference {
  readonly kind: 'floor' | 'wall' | 'avatar';
  readonly id: number;
}

export const nameHolder = ({ id, kind }: HolderReference): string => `${kind}:${id}`;
