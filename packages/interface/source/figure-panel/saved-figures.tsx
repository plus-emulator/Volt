import type { SavedFigure } from '@volt/world';
import { createMemo, For, onSettled, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { FigureControls, FigurePainter } from '../figure-controls.ts';
import { followSource } from '../follow-source.ts';
import { LoadedImage } from '../painted-image/painted-image.tsx';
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
  const figure = () => (props.canKeep ? props.savedFigure : undefined);
  const wear = (): void => {
    const shownFigure = figure();
    if (shownFigure) props.onChoose(readChosenFigure(shownFigure));
  };
  return (
    <li class={styles['slot']} title={props.canKeep ? undefined : readText('avatareditor.habboclub.info')}>
      <Show when={props.canKeep}>
        <button
          class={styles['keep']}
          type="button"
          title={`Keep this figure in slot ${props.slot}`}
          onClick={() => props.onSave()}
        >
          <ArtIcon name="slot-keep" title="›" />
        </button>
      </Show>
      <Show when={figure()}>
        <button class={styles['wear']} type="button" title={`Try on figure ${props.slot}`} onClick={wear}>
          <ArtIcon name="slot-wear" title="‹" />
        </button>
      </Show>
      <button class={styles['picture']} type="button" tabindex="-1" disabled={!figure()} onClick={wear}>
        <Show when={figure()?.figure} fallback={<ArtIcon name="slot-empty" title="" />}>
          {(shownFigure) => (
            <LoadedImage
              source={shownFigure()}
              load={(source) => props.loadFigureImage({ kind: 'player', figure: source })}
            />
          )}
        </Show>
      </button>
    </li>
  );
};

export const SavedFigures = (props: SavedFiguresProps) => {
  const readText = useWindowTexts();
  const { closet, commands, player } = props.controls;
  const isClubMember = followSource(player, (source) => source.isClubMember);
  const savedFigures = followSource(closet, (source) => source.savedFigures);
  const chosenFigure = createMemo(() => props.tailor.describe(props.chosen));
  onSettled(() => {
    if (isClubMember() && !closet.savedFigures) commands.requestSaved();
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
              canKeep={isClubMember()}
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
