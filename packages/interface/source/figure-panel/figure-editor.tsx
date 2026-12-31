import type { SavedFigure } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { FigureControls, FigurePainter } from '../figure-controls.ts';
import { followSource } from '../follow-source.ts';
import { useWindowTexts } from '../window-texts.tsx';
import type { ChosenFigure } from './chosen-figure.ts';
import { ClosetBrowser } from './closet-browser.tsx';
import { ClubPartsDialog } from './club-parts-dialog.tsx';
import { createEffectChoice, type EffectChoice, NO_EFFECT } from './create-effect-choice.ts';
import { createFitting } from './create-fitting.ts';
import { FigurePreview } from './figure-preview.tsx';
import { readFigureRules } from './figure-rules.ts';
import styles from './figure-editor.module.css';
import { SavedFigures } from './saved-figures.tsx';
import { Tailor } from './tailor.ts';
import { WearButton } from './wear-button.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { CLUB_PAGE_LINK } from '../club-controls.ts';

interface FigureEditorProps {
  readonly controls: FigureControls;
  readonly rules: Promise<string>;
}

interface NameplateProps {
  readonly name: string;
  readonly isClosetOpen: boolean;
  readonly onToggle: () => void;
}

const Nameplate = (props: NameplateProps) => {
  const readText = useWindowTexts();
  return (
    <header class={styles['nameplate']}>
      <strong class={styles['name']}>{props.name}</strong>
      <button
        class={styles['toggle']}
        type="button"
        title={readText('avatareditor.wardrobe.title')}
        aria-pressed={props.isClosetOpen ? 'true' : 'false'}
        onClick={() => props.onToggle()}
      >
        <ArtIcon name="closet-wardrobe" title={readText('avatareditor.category.wardrobe')} />
      </button>
    </header>
  );
};

interface FigureModelProps {
  readonly controls: FigureControls;
  readonly painter: FigurePainter;
  readonly tailor: Tailor;
  readonly worn: ChosenFigure;
  readonly chosen: ChosenFigure;
  readonly effectChoice: EffectChoice | undefined;
  readonly onChoose: (figure: ChosenFigure) => void;
  readonly onWear: (figure: SavedFigure) => void;
}

const FigureModel = (props: FigureModelProps) => {
  const [isClubAsked, setIsClubAsked] = createSignal(false);
  const chosenFigure = createMemo(() => props.tailor.describe(props.chosen));
  const links = props.controls.links;
  const openClubPage = links && (() => links.follow(`catalog/open/${CLUB_PAGE_LINK}`));
  return (
    <section class={styles['model']} aria-label="Preview">
      <FigurePreview
        figure={chosenFigure().figure}
        effectNumber={props.effectChoice?.chosenId() ?? NO_EFFECT}
        painter={props.painter}
      />
      <WearButton
        worn={props.tailor.describe(props.worn)}
        chosen={chosenFigure()}
        hasOtherEffect={props.effectChoice?.hasChanged() ?? false}
        hasClubParts={props.tailor.hasClubParts(props.chosen)}
        onWear={props.onWear}
        onWearEffect={() => props.effectChoice?.wear()}
        onClubParts={() => setIsClubAsked(true)}
      />
      <Show when={isClubAsked()}>
        <ClubPartsDialog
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
  const { closet, openPainter, player } = props.controls;
  const painter = openPainter();
  const rules = createMemo(async () => readFigureRules(await props.rules));
  const isClubMember = followSource(player, (source) => source.isClubMember);
  const ownedGarmentIds = followSource(closet, (source) => source.ownedGarmentIds);
  const tailor = createMemo(
    () => new Tailor(rules(), { isClubMember: isClubMember(), ownedGarmentIds: ownedGarmentIds() }),
  );
  const effectChoice = createEffectChoice(props.controls);
  const name = followSource(player, ({ details }) => details?.name ?? '');
  const { worn, chosen, choose, wear } = createFitting(props.controls, tailor);
  const [isClosetOpen, setIsClosetOpen] = createSignal(true);
  return (
    <div class={styles['editor']}>
      <div class={styles['stage']}>
        <Nameplate name={name()} isClosetOpen={isClosetOpen()} onToggle={() => setIsClosetOpen((isOpen) => !isOpen)} />
        <ClosetBrowser
          controls={props.controls}
          painter={painter}
          tailor={tailor()}
          chosen={chosen()}
          effectChoice={effectChoice}
          onChoose={choose}
        />
        <FigureModel
          controls={props.controls}
          painter={painter}
          tailor={tailor()}
          worn={worn()}
          chosen={chosen()}
          effectChoice={effectChoice}
          onChoose={choose}
          onWear={wear}
        />
      </div>
      <Show when={isClosetOpen()}>
        <SavedFigures
          controls={props.controls}
          painter={painter}
          tailor={tailor()}
          chosen={chosen()}
          isClubMember={isClubMember()}
          onChoose={choose}
        />
      </Show>
    </div>
  );
};
