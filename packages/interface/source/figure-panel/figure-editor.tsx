import { createMemo, createSignal, Show } from 'solid-js';
import type { FigureControls } from '../figure-controls.ts';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { type ChosenFigure, readChosenFigure } from './chosen-figure.ts';
import { ClosetBrowser } from './closet-browser.tsx';
import { FigurePreview } from './figure-preview.tsx';
import { readFigureRules } from './figure-rules.ts';
import { GenderButtons } from './gender-buttons.tsx';
import { randomizeFigure } from './randomize-figure.ts';
import styles from './figure-editor.module.css';
import { Tailor } from './tailor.ts';
import { WearButton } from './wear-button.tsx';

interface FigureEditorProps {
  readonly controls: FigureControls;
}

export const FigureEditor = (props: FigureEditorProps) => {
  const { closet, commands, loadFigureRules, openPainter, player } = props.controls;
  const painter = openPainter();
  const rules = createMemo(async () => readFigureRules(await loadFigureRules()));
  const isClubMember = followSource(player, (source) => source.isClubMember);
  const ownedGarmentIds = followSource(closet, (source) => source.ownedGarmentIds);
  const tailor = createMemo(
    () => new Tailor(rules(), { isClubMember: isClubMember(), ownedGarmentIds: ownedGarmentIds() }),
  );
  const wornFigure = followSource(player, ({ details }) => details?.figure ?? '');
  const wornGender = followSource(player, ({ details }) => details?.gender ?? '');
  const worn = createMemo(() => readChosenFigure({ figure: wornFigure(), gender: wornGender() }));
  const [chosen, setChosen] = createSignal<ChosenFigure>(() => worn());
  const chosenFigure = createMemo(() => tailor().describe(chosen()));

  return (
    <>
      <section class={styles['fitting']} aria-label="Preview">
        <FigurePreview figure={chosenFigure().figure} loadTurnedFigure={painter.loadTurnedFigure} />
        <div class={styles['commands']}>
          <Show when={!props.controls.hasFixedGender}>
            <GenderButtons chosen={chosen()} tailor={tailor()} onChoose={setChosen} />
          </Show>
          <PushButton onPress={() => setChosen(randomizeFigure(tailor(), chosen().gender))}>Random</PushButton>
          <PushButton onPress={() => setChosen(worn())}>Undo</PushButton>
          <WearButton worn={tailor().describe(worn())} chosen={chosenFigure()} onWear={commands.wear} />
        </div>
      </section>
      <ClosetBrowser
        controls={props.controls}
        painter={painter}
        tailor={tailor()}
        chosen={chosen()}
        isClubMember={isClubMember()}
        onChoose={setChosen}
      />
    </>
  );
};
