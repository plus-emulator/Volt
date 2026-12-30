import { createMemo, createSignal, For, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { FigureControls, FigurePainter } from '../figure-controls.ts';
import type { ChosenFigure } from './chosen-figure.ts';
import styles from './closet-browser.module.css';
import { GARMENT_GROUPS } from './garment-groups.ts';
import { GarmentBrowser } from './garment-browser.tsx';
import { GenderButtons } from './gender-buttons.tsx';
import type { Tailor } from './tailor.ts';

interface ClosetBrowserProps {
  readonly controls: FigureControls;
  readonly painter: FigurePainter;
  readonly tailor: Tailor;
  readonly chosen: ChosenFigure;
  readonly onChoose: (figure: ChosenFigure) => void;
}

const BODY_TYPE = 'hd';

interface Kind {
  readonly type: string;
  readonly title: string;
}

interface ClosetTabsProps {
  readonly tabs: readonly { readonly title: string; readonly icon: string }[];
  readonly chosenTitle: string | undefined;
  readonly onOpen: (title: string) => void;
}

const ClosetTabs = (props: ClosetTabsProps) => (
  <nav class={styles['tabs']} aria-label="Clothes">
    <For each={props.tabs}>
      {({ icon, title }) => (
        <button
          class={styles['tab']}
          type="button"
          title={title}
          data-icon={icon}
          aria-pressed={props.chosenTitle === title ? 'true' : 'false'}
          onClick={() => props.onOpen(title)}
        >
          <ArtIcon name={`closet-${icon}`} title={title} />
        </button>
      )}
    </For>
  </nav>
);

interface KindButtonsProps {
  readonly types: readonly Kind[];
  readonly shownType: string | undefined;
  readonly onChoose: (type: string) => void;
}

const KindButtons = (props: KindButtonsProps) => (
  <For each={props.types}>
    {({ title, type }) => (
      <button
        class={styles['kind']}
        type="button"
        title={title}
        aria-pressed={props.shownType === type ? 'true' : 'false'}
        onClick={() => props.onChoose(type)}
      >
        <ArtIcon name={props.shownType === type ? `garment-${type}` : `garment-${type}-off`} title={title} />
      </button>
    )}
  </For>
);

export const ClosetBrowser = (props: ClosetBrowserProps) => {
  const [groupTitle, setGroupTitle] = createSignal(GARMENT_GROUPS[0]?.title);
  const [chosenType, setChosenType] = createSignal('');
  const groups = createMemo(() =>
    GARMENT_GROUPS.map((group) => ({
      ...group,
      types: group.types.filter(({ type }) => props.tailor.listGarments(type, props.chosen.gender).length > 0),
    })).filter(({ types }) => types.length > 0),
  );
  const types = createMemo(() => groups().find(({ title }) => title === groupTitle())?.types ?? []);
  const shownType = createMemo(() => (types().find(({ type }) => type === chosenType()) ?? types()[0])?.type);
  const open = (title: string): void => {
    props.painter.releaseOldArt();
    setGroupTitle(title);
  };
  return (
    <>
      <ClosetTabs tabs={groups()} chosenTitle={groupTitle()} onOpen={open} />
      <div class={styles['closet']}>
        <fieldset class={styles['kinds']} aria-label="Kinds">
          <Show
            when={shownType() !== BODY_TYPE}
            fallback={
              <Show when={!props.controls.hasFixedGender}>
                <GenderButtons chosen={props.chosen} tailor={props.tailor} onChoose={props.onChoose} />
              </Show>
            }
          >
            <KindButtons types={types()} shownType={shownType()} onChoose={setChosenType} />
          </Show>
        </fieldset>
        <Show when={shownType()} keyed>
          {(type) => <GarmentBrowser {...props} type={type} />}
        </Show>
      </div>
    </>
  );
};
