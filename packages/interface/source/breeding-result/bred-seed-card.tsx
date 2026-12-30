import type { BredSeed } from '@volt/world';
import { Show } from 'solid-js';
import type { FurnitureDescriber } from '../building-controls.ts';
import { nameRarity } from '../name-rarity.ts';
import { LookButton } from '../look-button/look-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './breeding-result.module.css';

interface BredSeedCardProps {
  readonly seed: BredSeed;
  readonly describe: FurnitureDescriber;
  readonly canPlace: boolean;
  readonly onPlace: () => void;
}

export const BredSeedCard = (props: BredSeedCardProps) => {
  const readText = useWindowTexts();
  const description = () => props.describe({ kind: 'floor', typeId: props.seed.typeId });
  return (
    <figure class={styles['seed']}>
      <strong>{description().title}</strong>
      <span class={styles['preview']}>
        <img src={description().iconUrl} alt="" />
      </span>
      <figcaption>
        {readText('breedpetsresult.widget.seed1.raritylevel', { level: props.seed.rarity })}:{' '}
        {nameRarity(readText, props.seed.rarity)}
        <br />
        {readText('breedpetsresult.widget.seed1.description', { name: props.seed.ownerName })}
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
