import type { SavedFigure } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { FigureControls, FigurePainter } from '../figure-controls.ts';
import { followSource } from '../follow-source.ts';
import { NO_EFFECT } from '../follow-worn-effect.ts';
import { useWindowTexts } from '../window-texts.tsx';
import type { ChosenFigure } from './chosen-figure.ts';
import { ClosetBrowser } from './closet-browser.tsx';
import { ClubPartsQuestion } from './club-parts-question.tsx';
import { createEffectChoice, type EffectChoice, type FigureHotel } from './create-effect-choice.ts';
import { createFitting } from './create-fitting.ts';
import { createTailor } from './create-tailor.ts';
import { FigurePreview } from './figure-preview.tsx';
import styles from './figure-editor.module.css';
import { SavedFigures } from './saved-figures.tsx';
import type { Tailor } from './tailor.ts';
import { WearButton } from './wear-button.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { CLUB_PAGE_LINK } from '../club-controls.ts';

interface FigureEditorProps {
  readonly controls: FigureControls;
  readonly hotel?: FigureHotel;
  readonly rules: Promise<string>;
}

interface NameplateProps {
  readonly name: string;
  readonly isClosetOpen: boolean;
  readonly hasCloset: boolean;
  readonly onToggle: () => void;
}

const Nameplate = (props: NameplateProps) => {
  const readText = useWindowTexts();
  return (
    <header class={styles['nameplate']}>
      <strong class={styles['name']}>{props.name}</strong>
      <Show when={props.hasCloset}>
        <button
          class={styles['toggle']}
          type="button"
          title={readText('avatareditor.wardrobe.title')}
          aria-pressed={props.isClosetOpen ? 'true' : 'false'}
          onClick={() => props.onToggle()}
        >
          <ArtIcon name="closet-wardrobe" title={readText('avatareditor.category.wardrobe')} />
        </button>
      </Show>
    </header>
  );
};

interface FigureModelProps {
  readonly controls: FigureControls;
  readonly hotel: FigureHotel | undefined;
  readonly painter: FigurePainter;
  readonly tailor: Tailor;
  readonly chosen: ChosenFigure;
  readonly wornFigure: SavedFigure;
  readonly chosenFigure: SavedFigure;
  readonly effectChoice: EffectChoice | undefined;
  readonly onChoose: (figure: ChosenFigure) => void;
  readonly onWear: (figure: SavedFigure) => void;
}

const FigureModel = (props: FigureModelProps) => {
  const [isClubAsked, setIsClubAsked] = createSignal(false);
  const links = props.hotel?.links;
  const openClubPage = links && (() => links.follow(`catalog/open/${CLUB_PAGE_LINK}`));
  return (
    <section class={styles['model']} aria-label="Preview">
      <FigurePreview
        figure={props.chosenFigure.figure}
        effectNumber={props.effectChoice?.chosenId() ?? NO_EFFECT}
        painter={props.painter}
      />
      <WearButton
        worn={props.wornFigure}
        chosen={props.chosenFigure}
        canWearAgain={props.controls.hasOnlyClothes ?? false}
        hasOtherEffect={props.effectChoice?.hasChanged() ?? false}
        hasClubParts={props.tailor.hasClubParts(props.chosen)}
        onWear={props.onWear}
        onWearEffect={() => props.effectChoice?.wear()}
        onClubParts={() => setIsClubAsked(true)}
      />
      <Show when={isClubAsked()}>
        <ClubPartsQuestion
          onStrip={() => props.onChoose(props.tailor.stripClubParts(props.chosen))}
          onOpenClubPage={openClubPage}
          onClose={() => setIsClubAsked(false)}
        />
      </Show>
    </section>
  );
};

export const FigureEditor = (props: FigureEditorProps) => {
  loadPanelArt('clothes', 'clothes-editor');
  const { openPainter, player } = props.controls;
  const painter = openPainter();
  const tailor = createTailor(props.controls, () => props.rules);
  const effectChoice = createEffectChoice(props.controls.player, props.hotel);
  const name = followSource(player, ({ details }) => details?.name ?? '');
  const { worn, chosen, choose, wear } = createFitting(props.controls, tailor);
  const wornFigure = createMemo(() => tailor().describe(worn()));
  const chosenFigure = createMemo(() => tailor().describe(chosen()));
  const hasCloset = !props.controls.hasOnlyClothes;
  const [isClosetOpen, setIsClosetOpen] = createSignal(hasCloset);
  return (
    <div class={styles['editor']}>
      <div class={styles['stage']}>
        <Nameplate
          name={name()}
          isClosetOpen={isClosetOpen()}
          hasCloset={hasCloset}
          onToggle={() => setIsClosetOpen((isOpen) => !isOpen)}
        />
        <ClosetBrowser
          controls={props.controls}
          hotel={props.hotel}
          painter={painter}
          tailor={tailor()}
          chosen={chosen()}
          effectChoice={effectChoice}
          onChoose={choose}
        />
        <FigureModel
          controls={props.controls}
          hotel={props.hotel}
          painter={painter}
          tailor={tailor()}
          chosen={chosen()}
          wornFigure={wornFigure()}
          chosenFigure={chosenFigure()}
          effectChoice={effectChoice}
          onChoose={choose}
          onWear={wear}
        />
      </div>
      <Show when={isClosetOpen()}>
        <SavedFigures controls={props.controls} painter={painter} chosenFigure={chosenFigure()} onChoose={choose} />
      </Show>
    </div>
  );
};
