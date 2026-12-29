import { dynamic } from '@solidjs/web';
import { ROOM_HOLDER, type WiredSubject } from '@volt/world';
import { type Component, createSignal, lazy, Loading, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { Panel } from '../panel/panel.tsx';
import { TabBar } from '../tab-bar/tab-bar.tsx';
import type { WiredMenuControls } from '../wired-menu-controls.ts';
import styles from './wired-menu-panel.module.css';
import type { WiredPageProps } from './wired-page-props.ts';
import { loadPanelArt } from '../panel-art.ts';

interface WiredMenuPanelProps {
  readonly wantedPage: string | undefined;
  readonly controls: WiredMenuControls;
  readonly onClose: () => void;
}

const MonitorPage = lazy(() => import('./monitor-page.tsx'), { export: 'MonitorPage' });
const RoomLogPage = lazy(() => import('./room-log-page.tsx'), { export: 'RoomLogPage' });
const VariablesPage = lazy(() => import('./variables-page.tsx'), { export: 'VariablesPage' });
const InspectionPage = lazy(() => import('./inspection-page.tsx'), { export: 'InspectionPage' });
const ChestsPage = lazy(() => import('./chests-page.tsx'), { export: 'ChestsPage' });
const RoomSettingsPage = lazy(() => import('./room-settings-page.tsx'), { export: 'RoomSettingsPage' });

const PAGES: readonly { title: string; name: string; value: Component<WiredPageProps> }[] = [
  { title: 'Monitor', name: 'monitor', value: MonitorPage },
  { title: 'Log', name: 'log', value: RoomLogPage },
  { title: 'Variables', name: 'variables', value: VariablesPage },
  { title: 'Inspect', name: 'inspection', value: InspectionPage },
  { title: 'Chests', name: 'chests', value: ChestsPage },
  { title: 'Settings', name: 'settings', value: RoomSettingsPage },
];

const THIS_ROOM: WiredSubject = { holder: ROOM_HOLDER, objectId: 0 };

export const WiredMenuPanel = (props: WiredMenuPanelProps) => {
  loadPanelArt('wired');
  const [openPage, setOpenPage] = createSignal<{ readonly page: Component<WiredPageProps> }>((previous) => ({
    page: PAGES.find(({ name }) => name === props.wantedPage)?.value ?? previous?.page ?? MonitorPage,
  }));
  const OpenPage = dynamic(() => openPage().page);
  const [subject, setSubject] = createSignal(THIS_ROOM);
  const canRead = followSource(props.controls.wired, (wired) => wired.canRead);
  const inspect = (wanted: WiredSubject): void => {
    setSubject(wanted);
    setOpenPage({ page: InspectionPage });
  };
  return (
    <Panel title="Wired" onClose={props.onClose}>
      <div class={styles['menu']}>
        <Show
          when={canRead()}
          fallback={<p class={styles['text']}>The owner of this room does not let you look at its Wired.</p>}
        >
          <TabBar tabs={PAGES} chosen={openPage().page} onChoose={(page) => setOpenPage({ page })} />
          <h3 class={styles['band']}>{PAGES.find(({ value }) => value === openPage().page)?.title}</h3>
          <Loading fallback={<p class={styles['text']}>Loading…</p>}>
            <OpenPage controls={props.controls} subject={subject()} onInspect={inspect} />
          </Loading>
        </Show>
      </div>
    </Panel>
  );
};
