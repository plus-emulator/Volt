import type { BabyChance } from '@volt/world';
import { For, Loading, useContext } from 'solid-js';
import { FigureImage } from '../figure-image/figure-image.tsx';
import { PainterProvider } from '../painters.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './nest-breeding.module.css';

interface BabyChancesProps {
  readonly chances: readonly BabyChance[];
  readonly babyTypeId: number;
}

const RARITY_TITLES = [
  'breedpets.confirmation.widget.raritycategory.1',
  'breedpets.confirmation.widget.raritycategory.2',
  'breedpets.confirmation.widget.raritycategory.3',
  'breedpets.confirmation.widget.raritycategory.4',
] as const;
const PLAIN_COLOR = 'FFFFFF';

export const BabyChances = (props: BabyChancesProps) => {
  const readText = useWindowTexts();
  const { loadCompanionHead } = useContext(PainterProvider);
  const rows = () =>
    RARITY_TITLES.flatMap((titleKey, position) => {
      const chance = props.chances[position];
      return chance ? [{ ...chance, titleKey }] : [];
    });
  return (
    <section class={styles['chances']}>
      <strong>{readText('breedpets.confirmation.widget.breeding.info')}</strong>
      <div>
        <p>{readText('breedpets.confirmation.widget.text')}</p>
        <p>{readText('breedpets.confirmation.widget.info')}</p>
        <ul>
          <For each={rows()}>
            {(row) => (
              <li>
                <strong>{readText(row.titleKey, { percent: row.percentage })}</strong>
                <span class={styles['breeds']}>
                  <For each={row.paletteNumbers}>
                    {(paletteNumber) => (
                      <Loading>
                        <FigureImage
                          avatar={{ figure: `${props.babyTypeId} ${paletteNumber} ${PLAIN_COLOR}`, kind: 'pet' }}
                          loadFigureImage={loadCompanionHead}
                        />
                      </Loading>
                    )}
                  </For>
                </span>
              </li>
            )}
          </For>
        </ul>
      </div>
    </section>
  );
};
