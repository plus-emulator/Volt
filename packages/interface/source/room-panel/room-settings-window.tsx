import type { Friends } from '@volt/world';
import { createMemo, createSignal, Match, Show, Switch } from 'solid-js';
import { followFavourite } from '../follow-favourite.ts';
import { createHelpOpener } from '../help-page-opener.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { type NamedOption, nameOptions } from '../name-options.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { TabBar } from '../tab-bar/tab-bar.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { AccessPage } from './access-page.tsx';
import { ClubPage } from './club-page.tsx';
import { createSettingsDraft } from './create-settings-draft.ts';
import { GeneralPage } from './general-page.tsx';
import { RightsHolders } from './rights-holders.tsx';
import styles from './room-settings.module.css';
import { RulesPage } from './rules-page.tsx';
import type { SettingsField, SettingsPageProps } from './settings-page-props.ts';

interface RoomSettingsProps {
  readonly controls: Pick<HotelControls, 'navigator' | 'openHelpPage' | 'ownership' | 'player' | 'profile'>;
  readonly roomId: number;
  readonly hasGroup: boolean;
  readonly friendsInside?: Friends;
  readonly onClose: () => void;
}

type Tab = 'general' | 'access' | 'rights' | 'club' | 'rules';

const TABS: readonly NamedOption<Tab>[] = [
  { value: 'general', key: 'navigator.roomsettings.tab.1' },
  { value: 'access', key: 'navigator.roomsettings.tab.2' },
  { value: 'rights', key: 'navigator.roomsettings.tab.3' },
  { value: 'club', key: 'navigator.roomsettings.tab.4' },
  { value: 'rules', key: 'navigator.roomsettings.tab.5' },
];
const INSIDE_TABS: ReadonlySet<Tab> = new Set(['access', 'rights']);
const TAB_OF_FIELD: Readonly<Record<SettingsField, Tab>> = {
  name: 'general',
  password: 'access',
  passwordAgain: 'access',
  secondsToSleep: 'club',
  secondsToIdleKick: 'club',
};

const FLOOD_HELP_PAGE = 'chat/options';
const SETTINGS_RULES: WindowRules = { size: [341, 477], place: 'center', margins: [33, 0, 3] };

interface SettingsPagesProps extends RoomSettingsProps {
  readonly tab: Tab;
  readonly page: SettingsPageProps;
}

const SettingsPages = (props: SettingsPagesProps) => {
  const { isHome } = followFavourite(props.controls.navigator.navigator, () => props.roomId);
  const isInside = () => props.friendsInside !== undefined;
  return (
    <Switch>
      <Match when={props.tab === 'general'}>
        <GeneralPage
          {...props.page}
          controls={props.controls.navigator}
          hasGroup={props.hasGroup}
          isInside={isInside()}
          isHome={isHome()}
          onDelete={() => props.controls.ownership.commands.deleteRoom(props.roomId)}
        />
      </Match>
      <Match when={props.tab === 'access'}>
        <AccessPage {...props.page} hasGroup={props.hasGroup} controls={props.controls} />
      </Match>
      <Match when={props.tab === 'rights' && props.friendsInside}>
        {(friends) => (
          <RightsHolders
            controls={props.controls.ownership}
            friends={friends()}
            onOpenProfile={props.controls.profile.commands.open}
          />
        )}
      </Match>
      <Match when={props.tab === 'club'}>
        <ClubPage {...props.page} />
      </Match>
      <Match when={props.tab === 'rules'}>
        <RulesPage
          {...props.page}
          controls={props.controls.ownership}
          isInside={isInside()}
          onOpenProfile={props.controls.profile.commands.open}
        />
      </Match>
    </Switch>
  );
};

export const RoomSettingsWindow = (props: RoomSettingsProps) => {
  loadPanelArt('room-settings');
  const text = useWindowTexts();
  const [tab, setTab] = createSignal<Tab>('general');
  const openHelp = createHelpOpener(props.controls, FLOOD_HELP_PAGE);
  const { describePage, draft } = createSettingsDraft({
    controls: props.controls.ownership,
    player: props.controls.player,
    roomId: props.roomId,
    onError: (field) => setTab(TAB_OF_FIELD[field]),
  });
  const tabs = () =>
    nameOptions(
      TABS.filter(({ value }) => props.friendsInside || value === tab() || !INSIDE_TABS.has(value)),
      text,
    );

  return (
    <Panel
      title={text('navigator.roomsettings')}
      rules={SETTINGS_RULES}
      onHelp={tab() === 'club' ? openHelp : undefined}
      onClose={props.onClose}
    >
      <div class={styles['settings']} style={{ '--tab-count': tabs().length }}>
        <TabBar tabs={tabs()} chosen={tab()} onChoose={setTab} />
        <Show when={draft()}>
          {(shown) => {
            const page = createMemo(() => describePage(shown()));
            return <SettingsPages {...props} tab={tab()} page={page()} />;
          }}
        </Show>
      </div>
    </Panel>
  );
};
