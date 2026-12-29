import type { RoomSettings, RoomSettingsDraft } from '@volt/world';
import { createSignal, Match, Show, Switch } from 'solid-js';
import type { NavigatorControls } from '../navigator-controls.ts';
import type { OwnershipControls } from '../ownership-controls.ts';
import { followSource } from '../follow-source.ts';
import { AccessPage } from './access-page.tsx';
import { ClubPage } from './club-page.tsx';
import { GeneralPage } from './general-page.tsx';
import styles from './room-panel.module.css';
import { RulesPage } from './rules-page.tsx';
import { SaveBar } from './save-bar.tsx';

export type SettingsPage = 'general' | 'access' | 'rules' | 'club';

interface SettingsFormProps {
  readonly navigation: NavigatorControls;
  readonly controls: OwnershipControls;
  readonly hasGroup: boolean;
  readonly isInside: boolean;
  readonly settings: RoomSettings;
  readonly page: SettingsPage | undefined;
  readonly onDelete: () => void;
}

export const SettingsForm = (props: SettingsFormProps) => {
  const [draft, setDraft] = createSignal<RoomSettingsDraft>((previous) => ({
    ...props.settings,
    password: previous?.password ?? '',
  }));
  const isClubMember = followSource(props.navigation.player, (player) => player.isClubMember);
  const change = (part: Partial<RoomSettingsDraft>): void => {
    setDraft((previous) => ({ ...previous, ...part }));
  };
  return (
    <Show when={props.page}>
      <div class={styles['fields']}>
        <Switch>
          <Match when={props.page === 'general'}>
            <GeneralPage {...props} draft={draft()} isClubMember={isClubMember()} onChange={change} />
          </Match>
          <Match when={props.page === 'access'}>
            <AccessPage draft={draft()} onChange={change} />
          </Match>
          <Match when={props.page === 'rules'}>
            <RulesPage controls={props.controls} isInside={props.isInside} draft={draft()} onChange={change} />
          </Match>
          <Match when={props.page === 'club'}>
            <ClubPage draft={draft()} isClubMember={isClubMember()} onChange={change} />
          </Match>
        </Switch>
      </div>
      <SaveBar controls={props.controls} draft={draft()} />
    </Show>
  );
};
