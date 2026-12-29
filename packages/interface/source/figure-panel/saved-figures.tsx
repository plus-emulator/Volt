import type { SavedFigure } from '@volt/world';
import { createMemo, For, Loading, onSettled, Show } from 'solid-js';
import type { FigureControls, FigurePainter } from '../figure-controls.ts';
import { FigureImage } from '../figure-image/figure-image.tsx';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { type ChosenFigure, readChosenFigure } from './chosen-figure.ts';
import styles from './saved-figures.module.css';
import type { Tailor } from './tailor.ts';

const SLOTS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

interface SavedFiguresProps {
  readonly controls: FigureControls;
  readonly painter: FigurePainter;
  readonly tailor: Tailor;
  readonly chosen: ChosenFigure;
  readonly isClubMember: boolean;
  readonly onChoose: (figure: ChosenFigure) => void;
}

interface FigureSlotProps {
  readonly slot: number;
  readonly savedFigure: SavedFigure | undefined;
  readonly loadFigureImage: FigurePainter['loadFigureImage'];
  readonly onChoose: (figure: ChosenFigure) => void;
  readonly onSave: () => void;
}

const FigureSlot = (props: FigureSlotProps) => (
  <li class={styles['slot']}>
    <div class={styles['picture']}>
      <Show when={props.savedFigure}>
        {(savedFigure) => (
          <Loading>
            <FigureImage
              avatar={{ kind: 'player', figure: savedFigure().figure }}
              loadFigureImage={props.loadFigureImage}
            />
          </Loading>
        )}
      </Show>
    </div>
    <Show when={props.savedFigure}>
      {(savedFigure) => (
        <PushButton
          label={`Try on figure ${props.slot}`}
          onPress={() => props.onChoose(readChosenFigure(savedFigure()))}
        >
          Try on
        </PushButton>
      )}
    </Show>
    <PushButton label={`Keep this figure in slot ${props.slot}`} onPress={props.onSave}>
      {props.savedFigure ? 'Replace' : 'Keep'}
    </PushButton>
  </li>
);

export const SavedFigures = (props: SavedFiguresProps) => {
  const { closet, commands } = props.controls;
  const savedFigures = followSource(closet, (source) => source.savedFigures);
  const chosenFigure = createMemo(() => props.tailor.describe(props.chosen));
  onSettled(() => {
    if (!closet.savedFigures) commands.requestSaved();
  });
  return (
    <Show
      when={props.isClubMember}
      fallback={<p class={styles['notice']}>Club members can keep ten figures here to wear another day.</p>}
    >
      <ul class={styles['slots']}>
        <For each={SLOTS}>
          {(slot) => (
            <FigureSlot
              slot={slot}
              savedFigure={savedFigures()?.get(slot)}
              loadFigureImage={props.painter.loadFigureImage}
              onChoose={props.onChoose}
              onSave={() => commands.save(slot, chosenFigure())}
            />
          )}
        </For>
      </ul>
    </Show>
  );
};
