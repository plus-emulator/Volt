import { createMemo, createSignal, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { FigureControls } from '../figure-controls.ts';
import { followSource } from '../follow-source.ts';
import { type ChosenFigure, readChosenFigure } from './chosen-figure.ts';
import { ClosetBrowser } from './closet-browser.tsx';
import { FigurePreview } from './figure-preview.tsx';
import { readFigureRules } from './figure-rules.ts';
import styles from './figure-editor.module.css';
import { SavedFigures } from './saved-figures.tsx';
import { Tailor } from './tailor.ts';
import { WearButton } from './wear-button.tsx';
import { loadPanelArt } from '../panel-art.ts';

interface FigureEditorProps {
  readonly controls: FigureControls;
  readonly rules: Promise<string>;
}

interface NameplateProps {
  readonly name: string;
  readonly isClosetOpen: boolean;
  readonly onToggle: () => void;
}

const Nameplate = (props: NameplateProps) => (
  <header class={styles['nameplate']}>
    <strong class={styles['name']}>{props.name}</strong>
    <button
      class={styles['toggle']}
      type="button"
      title="My Wardrobe"
      aria-pressed={props.isClosetOpen ? 'true' : 'false'}
      onClick={() => props.onToggle()}
    >
      <ArtIcon name="closet-wardrobe" title="Wardrobe" />
    </button>
  </header>
);

export const FigureEditor = (props: FigureEditorProps) => {
  loadPanelArt('clothes', 'clothes-editor');
  const { closet, commands, openPainter, player } = props.controls;
  const painter = openPainter();
  const rules = createMemo(async () => readFigureRules(await props.rules));
  const isClubMember = followSource(player, (source) => source.isClubMember);
  const ownedGarmentIds = followSource(closet, (source) => source.ownedGarmentIds);
  const tailor = createMemo(
    () => new Tailor(rules(), { isClubMember: isClubMember(), ownedGarmentIds: ownedGarmentIds() }),
  );
  const name = followSource(player, ({ details }) => details?.name ?? '');
  const wornFigure = followSource(player, ({ details }) => details?.figure ?? '');
  const wornGender = followSource(player, ({ details }) => details?.gender ?? '');
  const worn = createMemo(() => readChosenFigure({ figure: wornFigure(), gender: wornGender() }));
  const [chosen, setChosen] = createSignal<ChosenFigure>(() => worn());
  const [isClosetOpen, setIsClosetOpen] = createSignal(true);
  const chosenFigure = createMemo(() => tailor().describe(chosen()));
  return (
    <div class={styles['editor']}>
      <div class={styles['stage']}>
        <Nameplate name={name()} isClosetOpen={isClosetOpen()} onToggle={() => setIsClosetOpen((isOpen) => !isOpen)} />
        <ClosetBrowser
          controls={props.controls}
          painter={painter}
          tailor={tailor()}
          chosen={chosen()}
          onChoose={setChosen}
        />
        <section class={styles['model']} aria-label="Preview">
          <FigurePreview figure={chosenFigure().figure} loadTurnedFigure={painter.loadTurnedFigure} />
          <WearButton worn={tailor().describe(worn())} chosen={chosenFigure()} onWear={commands.wear} />
        </section>
      </div>
      <Show when={isClosetOpen()}>
        <SavedFigures
          controls={props.controls}
          painter={painter}
          tailor={tailor()}
          chosen={chosen()}
          isClubMember={isClubMember()}
          onChoose={setChosen}
        />
      </Show>
    </div>
  );
};
