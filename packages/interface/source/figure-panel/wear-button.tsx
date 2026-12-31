import type { SavedFigure } from '@volt/world';
import { createEffect, createSignal, onCleanup, Show } from 'solid-js';
import { LookButton } from '../look-button/look-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { isSameFigure } from './chosen-figure.ts';
import styles from './wear-button.module.css';

const PAUSE_MILLISECONDS = 2250;

interface WearButtonProps {
  readonly worn: SavedFigure;
  readonly chosen: SavedFigure;
  readonly canWearAgain: boolean;
  readonly hasOtherEffect: boolean;
  readonly hasClubParts: boolean;
  readonly onWear: (figure: SavedFigure) => void;
  readonly onWearEffect: () => void;
  readonly onClubParts: () => void;
}

export const WearButton = (props: WearButtonProps) => {
  const readText = useWindowTexts();
  const [isPausing, setIsPausing] = createSignal(false);
  const [isRefused, setIsRefused] = createSignal(false);
  const isFigureWorn = (): boolean => isSameFigure(props.worn, props.chosen);
  const isWorn = (): boolean => isFigureWorn() && !props.hasOtherEffect;
  let pause: ReturnType<typeof setTimeout> | undefined;
  onCleanup(() => clearTimeout(pause));
  createEffect(
    () => props.chosen,
    () => {
      setIsRefused(false);
    },
  );

  const wear = (): void => {
    if (props.hasClubParts) {
      props.onClubParts();
      return;
    }
    const sentFigure = props.chosen;
    if (!isFigureWorn() || props.canWearAgain) props.onWear(sentFigure);
    props.onWearEffect();
    setIsRefused(false);
    setIsPausing(true);
    pause = setTimeout(() => {
      setIsPausing(false);
      setIsRefused(isSameFigure(props.chosen, sentFigure) && !isFigureWorn());
    }, PAUSE_MILLISECONDS);
  };

  return (
    <div class={styles['wear']}>
      <LookButton look="thick" isDisabled={isPausing() || (isWorn() && !props.canWearAgain)} onPress={wear}>
        {isPausing() && isWorn() ? 'Saved' : readText('avatareditor.save')}
      </LookButton>
      <Show when={isRefused()}>
        <p class={styles['refusal']} role="alert">
          The hotel did not accept this figure.
        </p>
      </Show>
    </div>
  );
};
