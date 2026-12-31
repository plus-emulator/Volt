import type { SavedFigure } from '@volt/world';
import { createEffect, createSignal, onCleanup, Show } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './wear-button.module.css';

const PAUSE_MILLISECONDS = 2250;

interface WearButtonProps {
  readonly worn: SavedFigure;
  readonly chosen: SavedFigure;
  readonly hasClubParts: boolean;
  readonly onWear: (figure: SavedFigure) => void;
  readonly onClubParts: () => void;
}

const isSameFigure = (first: SavedFigure, second: SavedFigure): boolean =>
  first.figure === second.figure && first.gender === second.gender;

export const WearButton = (props: WearButtonProps) => {
  const readText = useWindowTexts();
  const [isPausing, setIsPausing] = createSignal(false);
  const [isRefused, setIsRefused] = createSignal(false);
  const isWorn = (): boolean => isSameFigure(props.worn, props.chosen);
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
    props.onWear(sentFigure);
    setIsRefused(false);
    setIsPausing(true);
    pause = setTimeout(() => {
      setIsPausing(false);
      setIsRefused(isSameFigure(props.chosen, sentFigure) && !isWorn());
    }, PAUSE_MILLISECONDS);
  };

  return (
    <div class={styles['wear']}>
      <PushButton isDisabled={isPausing() || isWorn()} onPress={wear}>
        {isPausing() && isWorn() ? 'Saved' : readText('avatareditor.save')}
      </PushButton>
      <Show when={isRefused()}>
        <p class={styles['refusal']} role="alert">
          The hotel did not accept this figure.
        </p>
      </Show>
    </div>
  );
};
