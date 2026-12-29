import { createMemo, createSignal, For, Show } from 'solid-js';
import type { FigureControls, FigurePainter } from '../figure-controls.ts';
import { IconChoice } from '../icon-choice/icon-choice.tsx';
import { ScrollRow } from '../scroll-row/scroll-row.tsx';
import { TabBar } from '../tab-bar/tab-bar.tsx';
import type { ChosenFigure } from './chosen-figure.ts';
import styles from './closet-browser.module.css';
import { GARMENT_GROUPS } from './garment-groups.ts';
import { GarmentBrowser } from './garment-browser.tsx';
import { SavedFigures } from './saved-figures.tsx';
import type { Tailor } from './tailor.ts';

const SAVED_TITLE = 'Saved';

interface ClosetBrowserProps {
  readonly controls: FigureControls;
  readonly painter: FigurePainter;
  readonly tailor: Tailor;
  readonly chosen: ChosenFigure;
  readonly isClubMember: boolean;
  readonly onChoose: (figure: ChosenFigure) => void;
}

export const ClosetBrowser = (props: ClosetBrowserProps) => {
  const [groupTitle, setGroupTitle] = createSignal(GARMENT_GROUPS[0]?.title);
  const [chosenType, setChosenType] = createSignal('');
  const groups = createMemo(() =>
    GARMENT_GROUPS.map(({ title, types }) => ({
      title,
      types: types.filter(({ type }) => props.tailor.listGarments(type, props.chosen.gender).length > 0),
    })).filter(({ types }) => types.length > 0),
  );
  const groupTabs = () =>
    [...groups().map(({ title }) => title), SAVED_TITLE].map((title) => ({ value: title, title }));
  const types = createMemo(() => groups().find(({ title }) => title === groupTitle())?.types ?? []);
  const shownType = createMemo(() => (types().find(({ type }) => type === chosenType()) ?? types()[0])?.type);
  const open = (title: string): void => {
    props.painter.releaseOldArt();
    setGroupTitle(title);
  };
  return (
    <div class={styles['closet']}>
      <TabBar tabs={groupTabs()} chosen={groupTitle()} onChoose={open} />
      <Show when={types().length > 1}>
        <nav class={styles['kinds']} aria-label="Kinds">
          <ScrollRow>
            <For each={types()}>
              {({ title, type }) => (
                <IconChoice
                  icon={`garment-${type}`}
                  title={title}
                  isChosen={shownType() === type}
                  onPress={() => setChosenType(type)}
                />
              )}
            </For>
          </ScrollRow>
        </nav>
      </Show>
      <Show when={shownType()} keyed fallback={<SavedFigures {...props} />}>
        {(type) => <GarmentBrowser {...props} type={type} />}
      </Show>
    </div>
  );
};
