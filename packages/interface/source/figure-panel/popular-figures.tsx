import { createMemo, For, onSettled } from 'solid-js';
import type { FigureControls, FigurePainter } from '../figure-controls.ts';
import { followSource } from '../follow-source.ts';
import { LoadedImage } from '../painted-image/painted-image.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { type ChosenFigure, readChosenFigure } from './chosen-figure.ts';
import editorStyles from './figure-editor.module.css';
import styles from './popular-figures.module.css';

interface PopularFiguresProps {
  readonly controls: FigureControls;
  readonly loadFigureImage: FigurePainter['loadFigureImage'];
  readonly gender: string;
  readonly onChoose: (figure: ChosenFigure) => void;
}

export const PopularFigures = (props: PopularFiguresProps) => {
  const readText = useWindowTexts();
  const { closet, commands } = props.controls;
  const popularFigures = followSource(closet, (source) => source.popularFigures);
  const shownFigures = createMemo(() => popularFigures().filter(({ gender }) => gender.toUpperCase() === props.gender));
  onSettled(() => {
    if (closet.popularFigures.length === 0) commands.requestPopular();
  });
  return (
    <div class={[editorStyles['closet'], styles['popular']]}>
      <header>
        <h3 class={styles['title']}>{readText('avatareditor.hotlooks.title')}</h3>
        <p class={styles['advice']}>{readText('avatareditor.hotlooks.choose')}</p>
      </header>
      <ul class={styles['figures']}>
        <For each={shownFigures()}>
          {(popularFigure) => (
            <li>
              <button
                class={styles['figure']}
                type="button"
                title={readText('avatareditor.hotlooks.choose')}
                onClick={() => props.onChoose(readChosenFigure(popularFigure))}
              >
                <LoadedImage
                  source={popularFigure.figure}
                  load={(figure) => props.loadFigureImage({ kind: 'player', figure })}
                />
              </button>
            </li>
          )}
        </For>
      </ul>
    </div>
  );
};
