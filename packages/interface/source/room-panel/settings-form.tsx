import type { RoomSettingsDraft } from '@volt/world';
import { createSignal, Match, onSettled, Show, Switch } from 'solid-js';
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
  readonly roomId: number;
  readonly page: SettingsPage | undefined;
  readonly onDelete: () => void;
}

export const SettingsForm = (props: SettingsFormProps) => {
  const settings = followSource(props.controls.ownership, (ownership) => ownership.findSettings(props.roomId));
  const [draft, setDraft] = createSignal<RoomSettingsDraft | undefined>((previous) => {
    const loaded = settings();
    return loaded && { ...loaded, password: previous?.password ?? '' };
  });
  const isClubMember = followSource(props.navigation.player, (player) => player.isClubMember);
  const change = (part: Partial<RoomSettingsDraft>): void => {
    setDraft((previous) => previous && { ...previous, ...part });
  };
  onSettled(() => props.controls.openSettings(props.roomId));
  return (
    <Show when={draft()} fallback={<p class={styles['hint']}>Loading the settings…</p>}>
      {(shown) => (
        <Show when={props.page}>
          <div class={styles['fields']}>
            <Switch>
              <Match when={props.page === 'general'}>
                <GeneralPage {...props} draft={shown()} isClubMember={isClubMember()} onChange={change} />
              </Match>
              <Match when={props.page === 'access'}>
                <AccessPage draft={shown()} onChange={change} />
              </Match>
              <Match when={props.page === 'rules'}>
                <RulesPage controls={props.controls} isInside={props.isInside} draft={shown()} onChange={change} />
              </Match>
              <Match when={props.page === 'club'}>
                <ClubPage draft={shown()} isClubMember={isClubMember()} onChange={change} />
              </Match>
            </Switch>
          </div>
          <SaveBar controls={props.controls} draft={shown()} />
        </Show>
      )}
    </Show>
  );
};
