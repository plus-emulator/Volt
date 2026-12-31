import type { CatalogueOffer } from '@volt/world';
import { useContext } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { LoadedImage } from '../painted-image/painted-image.tsx';
import { type Painters, PainterProvider } from '../painters.ts';
import { PriceBox } from '../price-box/price-box.tsx';
import styles from './pet-order.module.css';

interface PetStageProps {
  readonly figure: string;
  readonly breedName: string;
  readonly offer: CatalogueOffer;
  readonly controls: CatalogueControls;
}

const HORSE = '15 ';
const HORSE_DIRECTION = 2;
const PET_DIRECTION = 3;

const isHorse = (figure: string): boolean => figure.startsWith(HORSE);

export const paintOfferedPet = (loadFigureImage: Painters['loadFigureImage'], figure: string) =>
  loadFigureImage({ kind: 'pet', figure }, isHorse(figure) ? HORSE_DIRECTION : PET_DIRECTION);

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
