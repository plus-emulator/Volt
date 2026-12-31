import { type CatalogueOffer, findSingleProduct } from '@volt/world';
import { useContext } from 'solid-js';
import { LoadedImage } from '../painted-image/painted-image.tsx';
import { PainterProvider } from '../painters.ts';

export const TREATMENT_LAYOUT = 'petcustomization';

export const TreatedHorse = (props: { readonly offer?: CatalogueOffer }) => {
  const { loadTreatedHorse } = useContext(PainterProvider);
  return <LoadedImage source={props.offer && findSingleProduct(props.offer)?.typeId} load={loadTreatedHorse} />;
};
