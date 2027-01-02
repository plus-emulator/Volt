import type { NestParent } from '@volt/world';
import { PetFigure } from '../pet-figure/pet-figure.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './nest-breeding.module.css';

export const NestParentCard = (props: { readonly parent: NestParent }) => {
  const readText = useWindowTexts();
  return (
    <figure class={styles['parent']}>
      <strong>{props.parent.name}</strong>
      <span class={styles['picture']}>
        <PetFigure pet={{ figure: props.parent.figure, kind: 'pet', petLevel: props.parent.level }} />
      </span>
      <figcaption>
        <span>{readText('breedpets.widget.pet1.level', { level: props.parent.level })}</span>
        <span>{readText('breedpets.widget.pet1.description', { name: props.parent.ownerName })}</span>
      </figcaption>
    </figure>
  );
};
