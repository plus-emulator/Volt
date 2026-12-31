import type { Avatar } from '@volt/world';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { PetFigure } from '../pet-figure/pet-figure.tsx';

export const PatientPicture = (props: { readonly pet: Avatar }) => {
  loadPanelArt('furniture');
  return (
    <>
      <ArtIcon name="product-backdrop" title="" />
      <PetFigure pet={props.pet} />
    </>
  );
};
