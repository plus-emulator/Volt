import { dynamic } from '@solidjs/web';
import { FURNITURE_HOLDER, type WiredMenuRefusal, type WiredSubject } from '@volt/world';
import { type Component, createMemo, createSignal, lazy, Loading } from 'solid-js';
import type { PanelOpening } from '../hotel-panels/panel-names.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { TabBar } from '../tab-bar/tab-bar.tsx';
import { useWiredTexts, WiredTextProvider, type WiredTextReader } from '../wired-texts.tsx';
import type { WiredMenuControls } from '../wired-menu-controls.ts';
import { announceRefusals } from './announce-refusals.ts';
import { isRoomLogWanted, readWantedPlace } from './read-wanted-place.ts';
import styles from './wired-menu-panel.module.css';
import type { WiredPageProps } from './wired-page-props.ts';
import { type OpenWiredWindows, WiredWindows } from './wired-windows.tsx';

interface WiredMenuPanelProps {
  readonly opening: PanelOpening | undefined;
  readonly controls: WiredMenuControls;
  readonly onClose: () => void;
}

const MonitorPage = lazy(() => import('./monitor-page.tsx'), { export: 'MonitorPage' });
const VariablesPage = lazy(() => import('./variables-page.tsx'), { export: 'VariablesPage' });
const InspectionPage = lazy(() => import('./inspection-page.tsx'), { export: 'InspectionPage' });
const ChestsPage = lazy(() => import('./chests-page.tsx'), { export: 'ChestsPage' });
const RoomSettingsPage = lazy(() => import('./room-settings-page.tsx'), { export: 'RoomSettingsPage' });

type PageName = 'monitor' | 'variable_overview' | 'inspection' | 'chests' | 'settings';

const PAGE_NAMES: readonly PageName[] = ['monitor', 'variable_overview', 'inspection', 'chests', 'settings'];
const PAGES: Readonly<Record<PageName, Component<WiredPageProps>>> = {
  monitor: MonitorPage,
  variable_overview: VariablesPage,
  inspection: InspectionPage,
  chests: ChestsPage,
  settings: RoomSettingsPage,
};
const MENU_RULES: WindowRules = { size: [500, 500], place: [36, 35], margins: [33, 0, 1] };
const NOTHING_CHOSEN: WiredSubject = { holder: FURNITURE_HOLDER, objectId: 0 };

const isPageName = (name: string | undefined): name is PageName => name !== undefined && Object.hasOwn(PAGES, name);

const describeRefusal = (refusal: WiredMenuRefusal, text: WiredTextReader): string =>
  text(
    refusal === 'ownerOnly'
      ? 'wiredmenu.error_message.7'
      : 'wiredmenu.variable_management_detail.notification.modification_failed',
  );

const WiredMenu = (props: WiredMenuPanelProps) => {
  loadPanelArt('wired');
  const text = useWiredTexts();
  const place = createMemo(() => ({ ...readWantedPlace(props.opening?.section), opening: props.opening }));
  const [openPage, setOpenPage] = createSignal<PageName>((previous) => {
    const { page } = place();
    return isPageName(page) ? page : (previous ?? 'monitor');
  });
  const OpenPage = dynamic(() => PAGES[openPage()]);
  const [subject, setSubject] = createSignal<WiredSubject>((previous) => place().subject ?? previous ?? NOTHING_CHOSEN);
  const [opened, setOpened] = createSignal<OpenWiredWindows>((previous) =>
    isRoomLogWanted(props.opening?.section) ? { ...previous, hasRoomLog: true } : (previous ?? {}),
  );
  const change = (wanted: OpenWiredWindows): void => {
    setOpened((previous) => ({ ...previous, ...wanted }));
  };
  announceRefusals(props.controls.menu, (refusal) => props.controls.showNotice(describeRefusal(refusal, text)));
  const tabs = createMemo(() => PAGE_NAMES.map((name) => ({ value: name, title: text(`wiredmenu.${name}.tab`) })));
  return (
    <>
      <Panel title={text('wiredmenu.title')} rules={MENU_RULES} onClose={props.onClose}>
        <div class={styles['menu']}>
          <div class={styles['tabs']}>
            <TabBar tabs={tabs()} chosen={openPage()} onChoose={setOpenPage} />
          </div>
          <h3 class={styles['band']}>{text(`wiredmenu.${openPage()}.title`)}</h3>
          <div class={styles['page']}>
            <Loading>
              <OpenPage
                controls={props.controls}
                subject={subject()}
                wantedVariable={place().variableName}
                onInspect={setSubject}
                onOpenWindow={change}
              />
            </Loading>
          </div>
        </div>
      </Panel>
      <WiredWindows controls={props.controls} opened={opened()} onChange={change} />
    </>
  );
};

export const WiredMenuPanel = (props: WiredMenuPanelProps) => (
  <WiredTextProvider load={props.controls.loadTexts}>
    <WiredMenu {...props} />
  </WiredTextProvider>
);
