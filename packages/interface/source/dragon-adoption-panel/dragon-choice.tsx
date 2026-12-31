import type { DragonColor } from '@volt/world';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './dragon-adoption-panel.module.css';

interface DragonChoiceProps {
  readonly color: DragonColor;
  readonly isAdopted: boolean;
  readonly canAdopt: boolean;
  readonly onAdopt: () => void;
  readonly onPackage: (element: HTMLElement) => void;
}

export const DragonChoice = (props: DragonChoiceProps) => {
  const readText = useWindowTexts();
  return (
    <section class={styles['choice']} data-color={props.color}>
      <div ref={(element) => props.onPackage(element)} class={styles['package']} />
      <div class={styles['offer']}>
        <strong>{readText(`cursed_dragon_adoption.${props.color}`)}</strong>
        <PushButton isDisabled={!props.canAdopt} onPress={props.onAdopt}>
          {readText(props.isAdopted ? 'cursed_dragon_adoption.adopted' : 'cursed_dragon_adoption.adopt')}
        </PushButton>
      </div>
    </section>
  );
};
