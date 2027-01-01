import type { BredSeed } from '@volt/world';
import { Show } from 'solid-js';
import windowStyles from '../breeding-window/breeding-window.module.css';
import type { FurnitureDescriber } from '../building-controls.ts';
import { FurnitureFront } from '../furniture-front/furniture-front.tsx';
import type { FurniturePainterLoader } from '../furniture-painter.ts';
import { LookButton } from '../look-button/look-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './breeding-result.module.css';

interface BredSeedCardProps {
  readonly seed: BredSeed;
  readonly describe: FurnitureDescriber;
  readonly loadPainter: FurniturePainterLoader;
  readonly canPlace: boolean;
  readonly onPlace: () => void;
}

export const BredSeedCard = (props: BredSeedCardProps) => {
  const readText = useWindowTexts();
  const furniture = () => ({ kind: 'floor', state: '', typeId: props.seed.typeId }) as const;
  return (
    <figure class={[windowStyles['card'], styles['seed']]}>
      <strong>{props.describe(furniture()).title}</strong>
      <span class={[windowStyles['preview'], styles['preview']]}>
        <FurnitureFront furniture={furniture()} loadPainter={props.loadPainter} />
      </span>
      <figcaption>
        <span>{readText('breedpetsresult.widget.seed1.raritylevel', { level: props.seed.rarity })}</span>
        <span>{readText('breedpetsresult.widget.seed1.description', { name: props.seed.ownerName })}</span>
      </figcaption>
      <Show when={props.seed.hasMutation}>
        <em>{readText('breedpetsresult.widget.info.mutation')}</em>
      </Show>
      <Show when={props.canPlace}>
        <LookButton look="thick" isMainAction onPress={props.onPlace}>
          {readText('breedpetsresult.widget.seed1.use')}
        </LookButton>
      </Show>
    </figure>
  );
};
