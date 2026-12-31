import { DRAGON_COLORS, type DragonColor } from '@volt/world';
import { useContext } from 'solid-js';
import { LoadedImage } from '../painted-image/painted-image.tsx';
import { PainterProvider } from '../painters.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './dragon-adoption-panel.module.css';

interface DragonChoiceProps {
  readonly color: DragonColor;
  readonly isAdopted: boolean;
  readonly canAdopt: boolean;
  readonly onAdopt: () => void;
}

const DRAGON_TYPE = 37;
const DRAGON_TINT = 'ffffff';
const DIRECTIONS = { blue: 2, purple: 4 } as const satisfies Record<DragonColor, number>;

export const DragonChoice = (props: DragonChoiceProps) => {
  const readText = useWindowTexts();
  const { loadFigureImage } = useContext(PainterProvider);
  return (
    <section class={styles['choice']} data-color={props.color}>
      <div class={styles['package']}>
        <span class={styles['dragon']}>
          <LoadedImage
            source={props.color}
            load={(color) =>
              loadFigureImage(
                { kind: 'pet', figure: `${DRAGON_TYPE} ${DRAGON_COLORS.indexOf(color)} ${DRAGON_TINT}` },
                DIRECTIONS[color],
              )
            }
          />
        </span>
      </div>
      <div class={styles['offer']}>
        <strong>{readText(`cursed_dragon_adoption.${props.color}`)}</strong>
        <PushButton isDisabled={!props.canAdopt} onPress={props.onAdopt}>
          {readText(props.isAdopted ? 'cursed_dragon_adoption.adopted' : 'cursed_dragon_adoption.adopt')}
        </PushButton>
      </div>
    </section>
  );
};
