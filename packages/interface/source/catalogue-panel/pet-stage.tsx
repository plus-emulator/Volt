import { type CatalogueOffer, findPetSpecies } from '@volt/world';
import { useContext } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { LoadedImage } from '../painted-image/painted-image.tsx';
import { type Painters, PainterProvider } from '../painters.ts';
import { PriceBox } from '../price-box/price-box.tsx';
import { hasDyes } from './pet-colors.ts';
import styles from './pet-order.module.css';

interface PetStageProps {
  readonly figure: string;
  readonly breedName: string;
  readonly offer: CatalogueOffer;
  readonly controls: Pick<HotelControls, 'locateImage'>;
}

const FRONT_DIRECTION = 2;
const CORNER_DIRECTION = 3;

const isHorse = (figure: string): boolean => findPetSpecies({ figure }) === 'horse';
const isFacingFront = (figure: string): boolean => isHorse(figure) || hasDyes(Number.parseInt(figure, 10));

export const paintOfferedPet = (loadFigureImage: Painters['loadFigureImage'], figure: string) =>
  loadFigureImage({ kind: 'pet', figure }, isFacingFront(figure) ? FRONT_DIRECTION : CORNER_DIRECTION);

export const PetStage = (props: PetStageProps) => {
  const { loadFigureImage } = useContext(PainterProvider);
  return (
    <section class={styles['stage']} data-plain={isHorse(props.figure) ? '' : undefined} aria-label={props.breedName}>
      <LoadedImage source={props.figure} load={(figure) => paintOfferedPet(loadFigureImage, figure)} />
      <div class={styles['price']}>
        <PriceBox price={props.offer} locateImage={props.controls.locateImage} />
      </div>
    </section>
  );
};
