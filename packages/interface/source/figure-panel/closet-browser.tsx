import { createMemo, createSignal, For, Match, Show, Switch } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { CLUB_CENTER_LINK } from '../club-controls.ts';
import type { FigureControls, FigurePainter } from '../figure-controls.ts';
import { useWording, type Wording } from '../window-texts.tsx';
import type { ChosenFigure } from './chosen-figure.ts';
import styles from './closet-browser.module.css';
import type { EffectChoice, FigureHotel } from './create-effect-choice.ts';
import { EffectBrowser } from './effect-browser.tsx';
import editorStyles from './figure-editor.module.css';
import { GARMENT_GROUPS } from './garment-groups.ts';
import { GarmentBrowser } from './garment-browser.tsx';
import { GenderButtons } from './gender-buttons.tsx';
import { PopularFigures } from './popular-figures.tsx';
import type { Tailor } from './tailor.ts';

interface ClosetBrowserProps {
  readonly controls: FigureControls;
  readonly hotel: FigureHotel | undefined;
  readonly painter: FigurePainter;
  readonly tailor: Tailor;
  readonly chosen: ChosenFigure;
  readonly effectChoice: EffectChoice | undefined;
  readonly onChoose: (figure: ChosenFigure) => void;
}

const BODY_TYPE = 'hd';
const EFFECTS_ICON = 'effects';
const POPULAR_ICON = 'hotlooks';
const POPULAR_TAB = { title: { key: 'avatareditor.category.hotlooks' }, icon: POPULAR_ICON } as const;
const EFFECTS_TAB = { title: { key: 'avatareditor.category.effects' }, icon: EFFECTS_ICON } as const;
const CLOTHES_ICONS = new Set(['torso', 'legs']);

interface Kind {
  readonly type: string;
  readonly title: Wording;
}

interface ClosetTabsProps {
  readonly tabs: readonly { readonly title: Wording; readonly icon: string }[];
  readonly chosenIcon: string | undefined;
  readonly onOpen: (icon: string) => void;
}

const ClosetTabs = (props: ClosetTabsProps) => {
  const write = useWording();
  return (
    <nav class={styles['tabs']} aria-label="Clothes">
      <For each={props.tabs}>
        {({ icon, title }) => (
          <button
            class={styles['tab']}
            type="button"
            title={write(title)}
            data-icon={icon}
            aria-pressed={props.chosenIcon === icon ? 'true' : 'false'}
            onClick={() => props.onOpen(icon)}
          >
            <ArtIcon name={`closet-${icon}`} title={write(title)} />
          </button>
        )}
      </For>
    </nav>
  );
};

interface KindButtonsProps {
  readonly types: readonly Kind[];
  readonly shownType: string | undefined;
  readonly onChoose: (type: string) => void;
}

const KindButtons = (props: KindButtonsProps) => {
  const write = useWording();
  return (
    <For each={props.types}>
      {({ title, type }) => (
        <button
          class={styles['kind']}
          type="button"
          title={write(title)}
          style={{ '--lit-icon': `var(--icon-garment-${type})` }}
          aria-pressed={props.shownType === type ? 'true' : 'false'}
          onClick={() => props.onChoose(type)}
        >
          <ArtIcon name={`garment-${type}-off`} title={write(title)} />
        </button>
      )}
    </For>
  );
};

interface GarmentClosetProps extends ClosetBrowserProps {
  readonly types: readonly Kind[];
  readonly shownType: string | undefined;
  readonly onChooseType: (type: string) => void;
}

interface EffectClosetProps {
  readonly hotel: FigureHotel | undefined;
  readonly choice: EffectChoice | undefined;
}

const GarmentCloset = (props: GarmentClosetProps) => (
  <div class={[editorStyles['closet'], styles['garments']]}>
    <fieldset class={styles['kinds']} aria-label="Kinds">
      <Show
        when={props.shownType !== BODY_TYPE}
        fallback={<GenderButtons chosen={props.chosen} tailor={props.tailor} onChoose={props.onChoose} />}
      >
        <KindButtons types={props.types} shownType={props.shownType} onChoose={props.onChooseType} />
      </Show>
    </fieldset>
    <Show when={props.shownType} keyed>
      {(type) => (
        <GarmentBrowser
          painter={props.painter}
          tailor={props.tailor}
          chosen={props.chosen}
          onChoose={props.onChoose}
          onLocked={() => props.hotel?.links.follow(CLUB_CENTER_LINK)}
          type={type}
        />
      )}
    </Show>
  </div>
);

const EffectCloset = (props: EffectClosetProps) => (
  <Show when={props.hotel} keyed>
    {(hotel) => (
      <Show when={props.choice} keyed>
        {(choice) => <EffectBrowser controls={hotel.effects} choice={choice} links={hotel.links} />}
      </Show>
    )}
  </Show>
);

export const ClosetBrowser = (props: ClosetBrowserProps) => {
  const { hasOnlyClothes } = props.controls;
  const offeredGroups = GARMENT_GROUPS.filter(({ icon }) => !hasOnlyClothes || CLOTHES_ICONS.has(icon));
  const [groupIcon, setGroupIcon] = createSignal(offeredGroups[0]?.icon);
  const [chosenType, setChosenType] = createSignal('');
  const gender = createMemo(() => props.chosen.gender);
  const groups = createMemo(() =>
    offeredGroups
      .map((group) => ({
        ...group,
        types: group.types.filter(({ type }) => props.tailor.listGarments(type, gender()).length > 0),
      }))
      .filter(({ types }) => types.length > 0),
  );
  const tabs = () => [
    ...groups(),
    ...(hasOnlyClothes ? [] : [POPULAR_TAB]),
    ...(props.effectChoice ? [EFFECTS_TAB] : []),
  ];
  const types = createMemo(() => groups().find(({ icon }) => icon === groupIcon())?.types ?? []);
  const shownType = createMemo(() => (types().find(({ type }) => type === chosenType()) ?? types()[0])?.type);
  const open = (icon: string): void => {
    props.painter.releaseOldArt();
    setGroupIcon(icon);
  };
  return (
    <>
      <ClosetTabs tabs={tabs()} chosenIcon={groupIcon()} onOpen={open} />
      <Switch
        fallback={<GarmentCloset {...props} types={types()} shownType={shownType()} onChooseType={setChosenType} />}
      >
        <Match when={groupIcon() === POPULAR_ICON}>
          <PopularFigures
            controls={props.controls}
            loadFigureImage={props.painter.loadFigureImage}
            gender={gender()}
            onChoose={props.onChoose}
          />
        </Match>
        <Match when={groupIcon() === EFFECTS_ICON}>
          <EffectCloset hotel={props.hotel} choice={props.effectChoice} />
        </Match>
      </Switch>
    </>
  );
};
