import { Dynamic } from '@solidjs/web';
import { ROOM_HOLDER, type WiredSubject } from '@volt/world';
import { type Component, createSignal, lazy, Loading, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { Panel } from '../panel/panel.tsx';
import type { SelectOption } from '../select-field/select-field.tsx';
import { TabBar } from '../tab-bar/tab-bar.tsx';
import type { WiredMenuControls } from '../wired-menu-controls.ts';
import styles from './wired-menu-panel.module.css';
import type { WiredPageProps } from './wired-page-props.ts';

interface WiredMenuPanelProps {
  readonly controls: WiredMenuControls;
  readonly onClose: () => void;
}

const MonitorPage = lazy(() => import('./monitor-page.tsx'), { export: 'MonitorPage' });
const RoomLogPage = lazy(() => import('./room-log-page.tsx'), { export: 'RoomLogPage' });
const VariablesPage = lazy(() => import('./variables-page.tsx'), { export: 'VariablesPage' });
const InspectionPage = lazy(() => import('./inspection-page.tsx'), { export: 'InspectionPage' });
const ChestsPage = lazy(() => import('./chests-page.tsx'), { export: 'ChestsPage' });
const RoomSettingsPage = lazy(() => import('./room-settings-page.tsx'), { export: 'RoomSettingsPage' });

const PAGES: readonly SelectOption<Component<WiredPageProps>>[] = [
  { title: 'Monitor', value: MonitorPage },
  { title: 'Log', value: RoomLogPage },
  { title: 'Variables', value: VariablesPage },
  { title: 'Inspect', value: InspectionPage },
  { title: 'Chests', value: ChestsPage },
  { title: 'Settings', value: RoomSettingsPage },
];

const THIS_ROOM: WiredSubject = { holder: ROOM_HOLDER, objectId: 0 };

export const WiredMenuPanel = (props: WiredMenuPanelProps) => {
  const [openPage, setOpenPage] = createSignal<{ readonly page: Component<WiredPageProps> }>({ page: MonitorPage });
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
          <Loading fallback={<p class={styles['text']}>Loading…</p>}>
            <Dynamic component={openPage().page} controls={props.controls} subject={subject()} onInspect={inspect} />
          </Loading>
        </Show>
      </div>
    </Panel>
  );
};
