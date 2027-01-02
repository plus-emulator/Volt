import { FURNITURE_HOLDER, type WiredSubject } from '@volt/world';
import { type Component, createEffect, createMemo, createSignal, lazy, Loading, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import type { PanelOpening } from '../panel-names.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { TabBar } from '../tab-bar/tab-bar.tsx';
import { useWiredTexts, WiredTextProvider } from '../wired-texts.tsx';
import { announceRefusals } from './announce-refusals.ts';
import { isRoomLogWanted, readWantedPlace } from './read-wanted-place.ts';
import styles from './wired-menu-panel.module.css';
import type { WiredPageProps } from './wired-page-props.ts';
import { type OpenWiredWindows, WiredWindows } from './wired-windows.tsx';

interface WiredMenuPanelProps {
  readonly opening: PanelOpening | undefined;
  readonly controls: HotelControls;
  readonly onClose: () => void;
}

const MonitorPage = lazy(() => import('./monitor-page.tsx'), { export: 'MonitorPage' });
const VariablesPage = lazy(() => import('./variables-page.tsx'), { export: 'VariablesPage' });
const InspectionPage = lazy(() => import('./inspection-page.tsx'), { export: 'InspectionPage' });
const ChestsPage = lazy(() => import('./chests-page.tsx'), { export: 'ChestsPage' });
const RoomSettingsPage = lazy(() => import('./room-settings-page.tsx'), { export: 'RoomSettingsPage' });

type PageName = 'monitor' | 'variable_overview' | 'inspection' | 'chests' | 'settings';

const PAGE_NAMES: readonly PageName[] = ['monitor', 'variable_overview', 'inspection', 'chests', 'settings'];
const PAGES: Readonly<Record<PageName, Component<WiredPageProps<keyof HotelControls>>>> = {
  monitor: MonitorPage,
  variable_overview: VariablesPage,
  inspection: InspectionPage,
  chests: ChestsPage,
  settings: RoomSettingsPage,
};
const MENU_RULES: WindowRules = { size: [500, 500], place: [36, 35], margins: [33, 0, 1] };
const NOTHING_CHOSEN: WiredSubject = { holder: FURNITURE_HOLDER, objectId: 0 };

const isPageName = (name: string | undefined): name is PageName => name !== undefined && Object.hasOwn(PAGES, name);

interface ChosenPageProps extends WiredPageProps<keyof HotelControls> {
  readonly name: PageName;
}

const ChosenPage = (props: ChosenPageProps) => (
  <div class={styles['page']}>
    <Loading>
      <Show when={PAGES[props.name]} keyed>
        {(Page) => <Page {...props} />}
      </Show>
    </Loading>
  </div>
);

const WiredMenu = (props: WiredMenuPanelProps) => {
  loadPanelArt('wired');
  const text = useWiredTexts();
  const place = createMemo(() => ({ ...readWantedPlace(props.opening?.section), opening: props.opening }));
  const [openPage, setOpenPage] = createSignal<PageName>((previous) => {
    const { page } = place();
    return isPageName(page) ? page : (previous ?? 'monitor');
  });
  const [subject, setSubject] = createSignal<WiredSubject>((previous) => place().subject ?? previous ?? NOTHING_CHOSEN);
  const [opened, setOpened] = createSignal<OpenWiredWindows>((previous) =>
    isRoomLogWanted(props.opening?.section) ? { ...previous, hasRoomLog: true } : (previous ?? {}),
  );
  const change = (wanted: OpenWiredWindows): void => {
    setOpened((previous) => ({ ...previous, ...wanted }));
  };
  const canRead = followSource(props.controls.wired.wired, (source) => source.canRead);
  createEffect(canRead, (isAllowed) => {
    if (!isAllowed) props.onClose();
  });
  announceRefusals(props.controls.wiredMenu.menu, props.controls.wired.announce);
  const tabs = createMemo(() => PAGE_NAMES.map((name) => ({ value: name, title: text(`wiredmenu.${name}.tab`) })));
  return (
    <>
      <Panel title={text('wiredmenu.title')} rules={MENU_RULES} onClose={props.onClose}>
        <div class={styles['menu']}>
          <div class={styles['tabs']}>
            <TabBar tabs={tabs()} chosen={openPage()} onChoose={setOpenPage} />
          </div>
          <h3 class={styles['band']} data-part="band">
            {text(`wiredmenu.${openPage()}.title`)}
          </h3>
          <ChosenPage
            name={openPage()}
            controls={props.controls}
            subject={subject()}
            wantedVariable={place().variableName}
            onInspect={setSubject}
            onOpenWindow={change}
          />
        </div>
      </Panel>
      <WiredWindows controls={props.controls} opened={opened()} onChange={change} />
    </>
  );
};

export const WiredMenuPanel = (props: WiredMenuPanelProps) => (
  <WiredTextProvider load={props.controls.wired.loadTexts}>
    <WiredMenu {...props} />
  </WiredTextProvider>
);
