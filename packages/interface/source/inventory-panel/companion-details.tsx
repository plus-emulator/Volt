import type { OwnedCompanion } from '@volt/world';
import { createMemo } from 'solid-js';
import type { CompanionControls } from '../companion-controls.ts';
import { FigureImage } from '../figure-image/figure-image.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './companion-details.module.css';
import { readPetType } from './find-companions.ts';

interface CompanionDetailsProps {
  readonly companion: OwnedCompanion;
  readonly loadPetNames: CompanionControls['loadPetNames'];
  readonly canPlace: boolean;
  readonly onPlace: () => void;
}

const IS_COARSE = matchMedia('(pointer: coarse)').matches;

export const CompanionDetails = (props: CompanionDetailsProps) => {
  const petNames = createMemo(() => props.loadPetNames());
  const describe = ({ figure, kind, motto }: OwnedCompanion): string =>
    kind === 'pet' ? petNames().nameType(readPetType(figure)) : motto;
  return (
    <section class={styles['details']} aria-label={props.companion.name}>
      <strong class={styles['name']}>{props.companion.name}</strong>
      <div class={styles['figure']}>
        <FigureImage avatar={props.companion} />
      </div>
      <span class={styles['text']}>{describe(props.companion)}</span>
      <div class={styles['place']}>
        <PushButton isMainAction={IS_COARSE} isDisabled={!props.canPlace} onPress={props.onPlace}>
          Place in room
        </PushButton>
      </div>
    </section>
  );
};
