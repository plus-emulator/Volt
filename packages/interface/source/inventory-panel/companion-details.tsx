import { findPetSpecies, type OwnedCompanion } from '@volt/world';
import { createMemo, Show, useContext } from 'solid-js';
import type { CompanionControls } from '../companion-controls.ts';
import { FigureImage } from '../figure-image/figure-image.tsx';
import { GrabRegion } from './grab-region.tsx';
import { IS_TOUCH } from '../is-phone.ts';
import { PainterProvider } from '../painters.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './companion-details.module.css';
import { readPetType } from './find-companions.ts';

interface CompanionDetailsProps {
  readonly companion: OwnedCompanion;
  readonly loadPetNames: CompanionControls['loadPetNames'];
  readonly canPlace: boolean;
  readonly onPlace: () => void;
}

const PLACE_TITLES = { pet: 'inventory.pets.placetoroom', bot: 'inventory.bot.placetoroom' } as const;
const PREVIEW_DIRECTION = 4;
const PLANT_DIRECTION = 2;

const chooseDirection = (companion: Pick<OwnedCompanion, 'figure'>): number =>
  findPetSpecies(companion) === 'plant' ? PLANT_DIRECTION : PREVIEW_DIRECTION;

export const CompanionDetails = (props: CompanionDetailsProps) => {
  const readText = useWindowTexts();
  const { loadFigureImage } = useContext(PainterProvider);
  const petNames = createMemo(() => props.loadPetNames());
  const describe = ({ figure, kind, motto }: OwnedCompanion): string =>
    kind === 'pet' ? petNames().nameType(readPetType(figure)) : motto;
  return (
    <section class={styles['details']} data-kind={props.companion.kind} aria-label={props.companion.name}>
      <strong class={styles['name']}>{props.companion.name}</strong>
      <div class={styles['figure']}>
        <FigureImage
          avatar={props.companion}
          petPosture={props.companion.petPosture}
          loadFigureImage={(companion) => loadFigureImage(companion, chooseDirection(companion))}
        />
        <Show when={!IS_TOUCH}>
          <GrabRegion
            title={readText(PLACE_TITLES[props.companion.kind])}
            onPress={props.onPlace}
            onPull={props.onPlace}
          />
        </Show>
      </div>
      <span class={styles['text']}>{describe(props.companion)}</span>
      <div class={styles['place']}>
        <PushButton isMainAction={IS_TOUCH} isDisabled={!props.canPlace} onPress={props.onPlace}>
          {readText(PLACE_TITLES[props.companion.kind])}
        </PushButton>
      </div>
    </section>
  );
};
