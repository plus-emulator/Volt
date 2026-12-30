import type { SavedFigure } from '@volt/world';
import { createMemo, For, Loading, onSettled, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { FigureControls, FigurePainter } from '../figure-controls.ts';
import { FigureImage } from '../figure-image/figure-image.tsx';
import { followSource } from '../follow-source.ts';
import { useWindowTexts } from '../window-texts.tsx';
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
  readonly canKeep: boolean;
  readonly loadFigureImage: FigurePainter['loadFigureImage'];
  readonly onChoose: (figure: ChosenFigure) => void;
  readonly onSave: () => void;
}

const FigureSlot = (props: FigureSlotProps) => {
  const readText = useWindowTexts();
  const wear = (): void => {
    const savedFigure = props.savedFigure;
    if (savedFigure) props.onChoose(readChosenFigure(savedFigure));
  };
  return (
    <li class={styles['slot']}>
      <button
        class={styles['keep']}
        type="button"
        title={props.canKeep ? `Keep this figure in slot ${props.slot}` : readText('avatareditor.habboclub.info')}
        disabled={!props.canKeep}
        onClick={() => props.onSave()}
      >
        <ArtIcon name="slot-keep" title="›" />
      </button>
      <button
        class={styles['wear']}
        type="button"
        title={`Try on figure ${props.slot}`}
        disabled={!props.savedFigure}
        onClick={wear}
      >
        <ArtIcon name="slot-wear" title="‹" />
      </button>
      <button class={styles['picture']} type="button" tabindex="-1" disabled={!props.savedFigure} onClick={wear}>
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
      </button>
    </li>
  );
};

export const SavedFigures = (props: SavedFiguresProps) => {
  const readText = useWindowTexts();
  const { closet, commands } = props.controls;
  const savedFigures = followSource(closet, (source) => source.savedFigures);
  const chosenFigure = createMemo(() => props.tailor.describe(props.chosen));
  onSettled(() => {
    if (props.isClubMember && !closet.savedFigures) commands.requestSaved();
  });
  return (
    <section class={styles['closet']} aria-label={readText('avatareditor.wardrobe.title')}>
      <h3 class={styles['title']}>
        {readText('avatareditor.wardrobe.title')}
        <span class={styles['club']} title={readText('avatareditor.habboclub.info')}>
          <ArtIcon name="wardrobe-club" title="HC" />
        </span>
      </h3>
      <ul class={styles['slots']}>
        <For each={SLOTS}>
          {(slot) => (
            <FigureSlot
              slot={slot}
              savedFigure={savedFigures()?.get(slot)}
              canKeep={props.isClubMember}
              loadFigureImage={props.painter.loadFigureImage}
              onChoose={props.onChoose}
              onSave={() => commands.save(slot, chosenFigure())}
            />
          )}
        </For>
      </ul>
    </section>
  );
};
